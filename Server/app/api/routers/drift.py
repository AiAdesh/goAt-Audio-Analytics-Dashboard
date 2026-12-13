from typing import Optional

import numpy as np
import pandas as pd
from fastapi import APIRouter, Query
from scipy.stats import ks_2samp

from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import (
    DriftGroupMetric,
    DriftResponse,
    HistogramBucket,
    PeriodComparisonMetric,
    StatisticalDriftMetric,
)

router = APIRouter(tags=["Drift"])


def _compute_psi(expected: np.ndarray, actual: np.ndarray, bins: int = 10) -> float:
    """Compute Population Stability Index between two numeric arrays."""
    if len(expected) == 0 or len(actual) == 0:
        return 0.0
    quantiles = np.linspace(0, 100, bins + 1)
    edges = np.unique(np.percentile(expected, quantiles))
    if len(edges) < 2:
        return 0.0
    edges[0] = -np.inf
    edges[-1] = np.inf

    exp_counts, _ = np.histogram(expected, bins=edges)
    act_counts, _ = np.histogram(actual, bins=edges)

    eps = 1e-4
    exp_pct = np.clip(exp_counts / len(expected), eps, None)
    act_pct = np.clip(act_counts / len(actual), eps, None)

    psi = float(np.sum((act_pct - exp_pct) * np.log(act_pct / exp_pct)))
    return round(psi, 4)


def _build_histogram(df: pd.DataFrame, col: str, edges: list[float], labels: list[str]) -> list[HistogramBucket]:
    """Build segment-stacked histogram buckets for a numeric customer column."""
    if len(df) == 0:
        return [
            HistogramBucket(bucket=label, customers=0, segment_0=0, segment_1=0, segment_2=0, segment_3=0)
            for label in labels
        ]

    binned = pd.cut(df[col], bins=edges, labels=labels, include_lowest=True, right=False)
    pivot = (
        df.assign(bucket=binned)
        .groupby(["bucket", "segment"], observed=False)
        .size()
        .unstack(fill_value=0)
    )

    result: list[HistogramBucket] = []
    for label in labels:
        s0 = int(pivot.at[label, 0]) if (label in pivot.index and 0 in pivot.columns) else 0
        s1 = int(pivot.at[label, 1]) if (label in pivot.index and 1 in pivot.columns) else 0
        s2 = int(pivot.at[label, 2]) if (label in pivot.index and 2 in pivot.columns) else 0
        s3 = int(pivot.at[label, 3]) if (label in pivot.index and 3 in pivot.columns) else 0
        result.append(
            HistogramBucket(
                bucket=label,
                customers=s0 + s1 + s2 + s3,
                segment_0=s0,
                segment_1=s1,
                segment_2=s2,
                segment_3=s3,
            )
        )
    return result


@router.get("/drift", response_model=DriftResponse)
def get_drift(
    city: Optional[str] = Query(default=None, description="Optional city filter"),
) -> DriftResponse:
    """Return spending distribution drift (matching detect_drift.py) plus temporal 2025 vs 2026 statistical tests."""
    store = get_data_store()

    seg_df = apply_dimension_filters(store.segmented_customers, city=city)
    orders_df = apply_dimension_filters(store.orders, city=city)

    # 1. Spending groups (Low Spending vs High Spending)
    total_customers = int(len(seg_df)) or 1
    grp = (
        seg_df.groupby("spending_group", observed=False, as_index=False)
        .agg(
            customer_count=("customer_id", "count"),
            average_spending=("total_spent", "mean"),
            average_order_revenue=("total_revenue", "mean"),
        )
    )

    # Align exact count & average_spending with drift_analysis.csv when unfiltered
    if not city or city.lower() == "all":
        da = store.drift_analysis.set_index("spending_group")
        for idx, row in grp.iterrows():
            label = str(row["spending_group"])
            if label in da.index:
                grp.at[idx, "customer_count"] = int(da.at[label, "customer_count"])
                grp.at[idx, "average_spending"] = float(da.at[label, "average_spending"])

    order_priority = {"Low Spending": 0, "High Spending": 1}
    grp = grp.sort_values(by="spending_group", key=lambda s: s.map(order_priority).fillna(99))

    spending_groups = [
        DriftGroupMetric(
            spending_group=str(row.spending_group),
            customer_count=int(row.customer_count),
            share_pct=round((int(row.customer_count) / total_customers) * 100, 2),
            average_spending=round(float(row.average_spending), 2),
            average_order_revenue=round(float(row.average_order_revenue), 2),
        )
        for row in grp.itertuples(index=False)
    ]

    # 2. Histograms for customer order revenue & total_spent
    rev_edges = [0, 5000, 10000, 20000, 30000, float("inf")]
    rev_labels = ["₹0–5k", "₹5k–10k", "₹10k–20k", "₹20k–30k", "₹30k+"]
    revenue_histogram = _build_histogram(seg_df, "total_revenue", rev_edges, rev_labels)

    spend_edges = [0, 10000, 20000, 30000, 40000, float("inf")]
    spend_labels = ["₹0–10k", "₹10k–20k", "₹20k–30k", "₹30k–40k", "₹40k+"]
    spending_histogram = _build_histogram(seg_df, "total_spent", spend_edges, spend_labels)

    # 3. Temporal Drift: 2025 vs 2026 Order Behavior (normalized by active calendar days)
    orders_2025 = orders_df[orders_df["order_date"].dt.year == 2025]
    orders_2026 = orders_df[orders_df["order_date"].dt.year == 2026]

    days_2025 = max(int((orders_2025["order_date"].max() - orders_2025["order_date"].min()).days) + 1, 1) if len(orders_2025) else 1
    days_2026 = max(int((orders_2026["order_date"].max() - orders_2026["order_date"].min()).days) + 1, 1) if len(orders_2026) else 1

    avg_daily_orders_25 = len(orders_2025) / days_2025
    avg_daily_orders_26 = len(orders_2026) / days_2026

    avg_daily_rev_25 = float(orders_2025["total_amount"].sum()) / days_2025
    avg_daily_rev_26 = float(orders_2026["total_amount"].sum()) / days_2026

    aov_25 = float(orders_2025["total_amount"].mean()) if len(orders_2025) else 0.0
    aov_26 = float(orders_2026["total_amount"].mean()) if len(orders_2026) else 0.0

    qty_25 = float(orders_2025["quantity"].mean()) if len(orders_2025) else 0.0
    qty_26 = float(orders_2026["quantity"].mean()) if len(orders_2026) else 0.0

    def _period_row(label: str, base: float, curr: float) -> PeriodComparisonMetric:
        chg = ((curr - base) / base) * 100 if base > 0 else 0.0
        abs_chg = abs(chg)
        status = "Stable" if abs_chg < 5 else ("Moderate Shift" if abs_chg < 15 else "Significant Drift")
        return PeriodComparisonMetric(
            metric=label,
            baseline_2025=round(base, 2),
            current_2026=round(curr, 2),
            change_pct=round(chg, 2),
            drift_status=status,
        )

    period_comparison = [
        _period_row("Daily Orders Avg", avg_daily_orders_25, avg_daily_orders_26),
        _period_row("Daily Revenue Avg (₹)", avg_daily_rev_25, avg_daily_rev_26),
        _period_row("Average Order Value (₹)", aov_25, aov_26),
        _period_row("Avg Units per Order", qty_25, qty_26),
    ]

    # 4. Statistical Drift Tests (KS-Test + PSI) between 2025 and 2026
    statistical_tests: list[StatisticalDriftMetric] = []
    for feature_label, col_name, source_25, source_26 in [
        ("Order Value (2025 vs 2026)", "total_amount", orders_2025, orders_2026),
        ("Order Quantity (2025 vs 2026)", "quantity", orders_2025, orders_2026),
    ]:
        arr_25 = source_25[col_name].to_numpy(dtype=float)
        arr_26 = source_26[col_name].to_numpy(dtype=float)
        if len(arr_25) > 0 and len(arr_26) > 0:
            ks_res = ks_2samp(arr_25, arr_26)
            ks_stat = round(float(ks_res.statistic), 4)
            p_val = round(float(ks_res.pvalue), 4)
            psi_val = _compute_psi(arr_25, arr_26, bins=5)
        else:
            ks_stat, p_val, psi_val = 0.0, 1.0, 0.0

        drift_flag = (p_val < 0.05) or (psi_val >= 0.1)
        status = "Drift Alert" if psi_val >= 0.2 else ("Minor Shift" if drift_flag else "No Drift")
        statistical_tests.append(
            StatisticalDriftMetric(
                feature=feature_label,
                ks_statistic=ks_stat,
                p_value=p_val,
                psi=psi_val,
                drift_detected=drift_flag,
                status=status,
            )
        )

    # Also test Low Spending vs High Spending actual order revenue distribution
    low_rev = seg_df[seg_df["spending_group"] == "Low Spending"]["total_revenue"].to_numpy(dtype=float)
    high_rev = seg_df[seg_df["spending_group"] == "High Spending"]["total_revenue"].to_numpy(dtype=float)
    if len(low_rev) > 0 and len(high_rev) > 0:
        ks_rev = ks_2samp(low_rev, high_rev)
        psi_rev = _compute_psi(low_rev, high_rev, bins=8)
        ks_stat_rev = round(float(ks_rev.statistic), 4)
        p_val_rev = round(float(ks_rev.pvalue), 4)
        drift_flag_rev = (p_val_rev < 0.05) or (psi_rev >= 0.1)
        status_rev = "Drift Alert" if psi_rev >= 0.2 else ("Minor Shift" if drift_flag_rev else "No Drift")
        statistical_tests.append(
            StatisticalDriftMetric(
                feature="Order Revenue (Low vs High Spend Group)",
                ks_statistic=ks_stat_rev,
                p_value=p_val_rev,
                psi=psi_rev,
                drift_detected=drift_flag_rev,
                status=status_rev,
            )
        )

    return DriftResponse(
        spending_groups=spending_groups,
        revenue_histogram=revenue_histogram,
        spending_histogram=spending_histogram,
        period_comparison=period_comparison,
        statistical_tests=statistical_tests,
    )
