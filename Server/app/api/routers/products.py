from typing import Optional

from fastapi import APIRouter, Query

from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import ProductMetric, ProductsResponse

router = APIRouter(tags=["Products"])


@router.get("/products", response_model=ProductsResponse)
def get_products(
    city: Optional[str] = Query(default=None, description="Optional city filter"),
    segment: Optional[int] = Query(default=None, ge=0, le=3, description="Optional segment filter"),
) -> ProductsResponse:
    """Return product performance across goAt Audio's 5 product lines."""
    store = get_data_store()

    orders_df = apply_dimension_filters(store.orders, city=city, segment=segment)
    reviews_df = apply_dimension_filters(store.reviews, city=city, segment=segment)

    total_revenue = float(orders_df["total_amount"].sum()) or 1.0

    prod_orders = (
        orders_df.groupby(["product_id", "product_name"], as_index=False)
        .agg(
            unit_price=("unit_price", "first"),
            total_orders=("order_id", "count"),
            units_sold=("quantity", "sum"),
            total_revenue=("total_amount", "sum"),
        )
        .sort_values("total_revenue", ascending=False)
    )

    prod_reviews = (
        reviews_df.groupby("product_id", as_index=False)
        .agg(
            average_rating=("rating", "mean"),
            review_count=("review_id", "count"),
        )
        .set_index("product_id")
    )

    products: list[ProductMetric] = []
    for row in prod_orders.itertuples(index=False):
        pid = str(row.product_id)
        avg_rat = round(float(prod_reviews.at[pid, "average_rating"]), 2) if pid in prod_reviews.index else 0.0
        rev_cnt = int(prod_reviews.at[pid, "review_count"]) if pid in prod_reviews.index else 0
        products.append(
            ProductMetric(
                product_id=pid,
                product_name=str(row.product_name),
                unit_price=round(float(row.unit_price), 2),
                total_orders=int(row.total_orders),
                units_sold=int(row.units_sold),
                total_revenue=round(float(row.total_revenue), 2),
                revenue_share_pct=round((float(row.total_revenue) / total_revenue) * 100, 2),
                average_rating=avg_rat,
                review_count=rev_cnt,
            )
        )

    monthly_product_revenue: list[dict] = []
    if len(orders_df) > 0:
        pivoted = (
            orders_df.assign(month=orders_df["order_date"].dt.to_period("M").astype(str))
            .groupby(["month", "product_name"])["total_amount"]
            .sum()
            .unstack(fill_value=0)
            .sort_index()
        )
        for month, row_series in pivoted.iterrows():
            entry: dict = {"month": month}
            for col in pivoted.columns:
                entry[str(col)] = round(float(row_series[col]), 2)
            monthly_product_revenue.append(entry)

    return ProductsResponse(
        products=products,
        monthly_product_revenue=monthly_product_revenue,
    )
