from typing import Optional

from fastapi import APIRouter, Query

from Server.app.api.config import SEGMENT_METADATA
from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import (
    SegmentMetric,
    SegmentRadarPoint,
    SegmentScatterPoint,
    SegmentsResponse,
)

router = APIRouter(tags=["Segments"])


@router.get("/segments", response_model=SegmentsResponse)
def get_segments(
    city: Optional[str] = Query(default=None, description="Optional city filter"),
) -> SegmentsResponse:
    """Return K-Means customer segment distribution, revenue by segment, radar profile, and cluster scatter sample."""
    store = get_data_store()

    seg_df = apply_dimension_filters(store.segmented_customers, city=city, segment=None)

    # When unfiltered, reuse segment_analysis.csv metrics directly alongside live revenue aggregation
    grouped = (
        seg_df.groupby("segment", as_index=False)
        .agg(
            total_customers=("customer_id", "count"),
            average_age=("age", "mean"),
            average_spending=("total_spent", "mean"),
            average_orders=("total_orders", "mean"),
            average_order_value=("average_order_value", "mean"),
            average_quantity=("total_quantity", "mean"),
            total_revenue=("total_revenue", "sum"),
            average_revenue_per_customer=("total_revenue", "mean"),
        )
        .sort_values("segment")
    )

    if not city or city.lower() == "all":
        # Align exact rounded figures from data/processed/segment_analysis.csv where present
        sa = store.segment_analysis.set_index("segment")
        for idx, row in grouped.iterrows():
            seg_id = int(row["segment"])
            if seg_id in sa.index:
                grouped.at[idx, "total_customers"] = int(sa.at[seg_id, "total_customers"])
                grouped.at[idx, "average_age"] = float(sa.at[seg_id, "average_age"])
                grouped.at[idx, "average_spending"] = float(sa.at[seg_id, "average_spending"])
                grouped.at[idx, "average_orders"] = float(sa.at[seg_id, "average_orders"])
                grouped.at[idx, "average_order_value"] = float(sa.at[seg_id, "average_order_value"])
                grouped.at[idx, "average_quantity"] = float(sa.at[seg_id, "average_quantity"])

    total_customers = int(grouped["total_customers"].sum()) or 1
    total_revenue = float(grouped["total_revenue"].sum()) or 1.0

    segments: list[SegmentMetric] = []
    for row in grouped.itertuples(index=False):
        seg_id = int(row.segment)
        meta = SEGMENT_METADATA.get(
            seg_id,
            {
                "name": f"Segment {seg_id}",
                "tag": "Cluster",
                "description": "",
                "color": "#94a3b8",
            },
        )
        segments.append(
            SegmentMetric(
                segment=seg_id,
                name=meta["name"],
                tag=meta["tag"],
                description=meta["description"],
                color=meta["color"],
                total_customers=int(row.total_customers),
                customer_share_pct=round((int(row.total_customers) / total_customers) * 100, 2),
                total_revenue=round(float(row.total_revenue), 2),
                revenue_share_pct=round((float(row.total_revenue) / total_revenue) * 100, 2),
                average_age=round(float(row.average_age), 2),
                average_spending=round(float(row.average_spending), 2),
                average_orders=round(float(row.average_orders), 2),
                average_order_value=round(float(row.average_order_value), 2),
                average_quantity=round(float(row.average_quantity), 2),
                average_revenue_per_customer=round(float(row.average_revenue_per_customer), 2),
            )
        )

    # Min-max normalized 0..100 profile across the 4 segments for RadarChart comparison
    radar_metrics = [
        ("Avg Orders", "average_orders"),
        ("Avg Order Value", "average_order_value"),
        ("Avg Units", "average_quantity"),
        ("Avg Age", "average_age"),
        ("Avg Revenue", "average_revenue_per_customer"),
    ]
    seg_lookup = {s.segment: s for s in segments}
    radar_profile: list[SegmentRadarPoint] = []
    for label, attr in radar_metrics:
        vals = [getattr(seg_lookup[s], attr) for s in sorted(seg_lookup.keys())]
        max_val = max(vals) if vals and max(vals) > 0 else 1.0
        radar_profile.append(
            SegmentRadarPoint(
                metric=label,
                seg_0=round((getattr(seg_lookup[0], attr) / max_val) * 100, 1) if 0 in seg_lookup else 0.0,
                seg_1=round((getattr(seg_lookup[1], attr) / max_val) * 100, 1) if 1 in seg_lookup else 0.0,
                seg_2=round((getattr(seg_lookup[2], attr) / max_val) * 100, 1) if 2 in seg_lookup else 0.0,
                seg_3=round((getattr(seg_lookup[3], attr) / max_val) * 100, 1) if 3 in seg_lookup else 0.0,
            )
        )

    # Deterministic stratified sample (up to 75 customers per segment) for responsive scatter plotting
    scatter_sample: list[SegmentScatterPoint] = []
    for seg_id in sorted(seg_df["segment"].unique().tolist()):
        subset = seg_df[seg_df["segment"] == seg_id]
        sample_n = min(75, len(subset))
        sampled = subset.sample(n=sample_n, random_state=42)
        for row in sampled.itertuples(index=False):
            scatter_sample.append(
                SegmentScatterPoint(
                    customer_id=int(row.customer_id),
                    segment=int(row.segment),
                    age=int(row.age),
                    total_orders=float(row.total_orders),
                    total_revenue=round(float(row.total_revenue), 2),
                    average_order_value=round(float(row.average_order_value), 2),
                    total_spent=round(float(row.total_spent), 2),
                    city=str(row.city),
                )
            )

    return SegmentsResponse(
        segments=segments,
        radar_profile=radar_profile,
        scatter_sample=scatter_sample,
    )
