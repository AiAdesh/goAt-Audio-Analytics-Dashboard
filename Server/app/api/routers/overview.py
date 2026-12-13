from typing import Optional

from fastapi import APIRouter, Query

from Server.app.api.config import SEGMENT_METADATA
from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import (
    FilterOptions,
    MonthlyTrendPoint,
    OverviewKpis,
    OverviewResponse,
)

router = APIRouter(tags=["Overview"])


@router.get("/overview", response_model=OverviewResponse)
def get_overview(
    city: Optional[str] = Query(default=None, description="Filter by city name"),
    segment: Optional[int] = Query(default=None, ge=0, le=3, description="Filter by K-Means segment (0-3)"),
) -> OverviewResponse:
    """Return core KPIs and monthly order/revenue trends."""
    store = get_data_store()

    customers_df = apply_dimension_filters(store.segmented_customers, city=city, segment=segment)
    orders_df = apply_dimension_filters(store.orders, city=city, segment=segment)
    reviews_df = apply_dimension_filters(store.reviews, city=city, segment=segment)
    tickets_df = apply_dimension_filters(store.tickets, city=city, segment=segment)

    total_customers = int(len(customers_df))
    total_orders = int(len(orders_df))
    total_revenue = float(orders_df["total_amount"].sum()) if total_orders > 0 else 0.0
    average_order_value = round(total_revenue / total_orders, 2) if total_orders > 0 else 0.0
    total_units_sold = int(orders_df["quantity"].sum()) if total_orders > 0 else 0

    total_reviews = int(len(reviews_df))
    average_rating = round(float(reviews_df["rating"].mean()), 2) if total_reviews > 0 else 0.0

    total_tickets = int(len(tickets_df))
    open_tickets = int((tickets_df["status"] == "Open").sum()) if total_tickets > 0 else 0

    monthly_trend = []
    if total_orders > 0:
        monthly = (
            orders_df.assign(month=orders_df["order_date"].dt.to_period("M").astype(str))
            .groupby("month", as_index=False)
            .agg(
                revenue=("total_amount", "sum"),
                orders=("order_id", "count"),
                units=("quantity", "sum"),
            )
            .sort_values("month")
        )
        for row in monthly.itertuples(index=False):
            aov = round(float(row.revenue) / int(row.orders), 2) if row.orders > 0 else 0.0
            monthly_trend.append(
                MonthlyTrendPoint(
                    month=row.month,
                    revenue=round(float(row.revenue), 2),
                    orders=int(row.orders),
                    units=int(row.units),
                    avg_order_value=aov,
                )
            )

    available_cities = sorted(store.segmented_customers["city"].unique().tolist())
    available_segments = [
        {"segment": seg_id, "name": SEGMENT_METADATA[seg_id]["name"]}
        for seg_id in sorted(store.segmented_customers["segment"].unique().tolist())
    ]

    return OverviewResponse(
        kpis=OverviewKpis(
            total_customers=total_customers,
            total_revenue=round(total_revenue, 2),
            total_orders=total_orders,
            average_order_value=average_order_value,
            total_units_sold=total_units_sold,
            average_rating=average_rating,
            total_reviews=total_reviews,
            total_tickets=total_tickets,
            open_tickets=open_tickets,
        ),
        monthly_trend=monthly_trend,
        filters=FilterOptions(cities=available_cities, segments=available_segments),
    )
