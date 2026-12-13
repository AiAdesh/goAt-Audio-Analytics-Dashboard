from dataclasses import dataclass
from functools import lru_cache
from typing import Optional

import pandas as pd

from Server.app.api.config import PROCESSED_DATA_DIR, RAW_DATA_DIR


@dataclass(frozen=True)
class DatasetStore:
    """In-memory store holding raw and processed goAt Audio datasets."""

    customers: pd.DataFrame
    orders: pd.DataFrame
    reviews: pd.DataFrame
    tickets: pd.DataFrame
    segmented_customers: pd.DataFrame
    segment_analysis: pd.DataFrame
    drift_analysis: pd.DataFrame


def _load_csvs() -> DatasetStore:
    customers = pd.read_csv(RAW_DATA_DIR / "customers.csv")
    orders = pd.read_csv(RAW_DATA_DIR / "orders.csv", parse_dates=["order_date"])
    reviews = pd.read_csv(RAW_DATA_DIR / "reviews.csv")
    tickets = pd.read_csv(RAW_DATA_DIR / "tickets.csv", parse_dates=["created_at"])

    segmented_customers = pd.read_csv(PROCESSED_DATA_DIR / "segmented_customers.csv")
    segment_analysis = pd.read_csv(PROCESSED_DATA_DIR / "segment_analysis.csv")
    drift_analysis = pd.read_csv(PROCESSED_DATA_DIR / "drift_analysis.csv")

    # Derive spending_group consistently with Server/app/drift/detect_drift.py
    segmented_customers["spending_group"] = pd.cut(
        segmented_customers["total_spent"],
        bins=2,
        labels=["Low Spending", "High Spending"],
    ).astype(str)

    # Enrich orders, reviews, and tickets with customer city and segment for cross-filtering
    customer_dims = segmented_customers[["customer_id", "city", "segment", "spending_group"]]
    orders = orders.merge(customer_dims, on="customer_id", how="left")
    reviews = reviews.merge(customer_dims, on="customer_id", how="left")
    tickets = tickets.merge(customer_dims, on="customer_id", how="left")

    # Attach product_name to reviews from orders product catalog
    product_lookup = orders[["product_id", "product_name"]].drop_duplicates()
    reviews = reviews.merge(product_lookup, on="product_id", how="left")

    return DatasetStore(
        customers=customers,
        orders=orders,
        reviews=reviews,
        tickets=tickets,
        segmented_customers=segmented_customers,
        segment_analysis=segment_analysis,
        drift_analysis=drift_analysis,
    )


@lru_cache(maxsize=1)
def get_data_store() -> DatasetStore:
    """Return cached DatasetStore instance loaded from CSV datasets."""
    return _load_csvs()


def apply_dimension_filters(
    df: pd.DataFrame,
    city: Optional[str] = None,
    segment: Optional[int] = None,
) -> pd.DataFrame:
    """Filter a DataFrame by optional city and segment values without mutating source."""
    filtered = df
    if city and city.lower() != "all":
        filtered = filtered[filtered["city"] == city]
    if segment is not None:
        filtered = filtered[filtered["segment"] == segment]
    return filtered
