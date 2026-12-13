from typing import Optional

from fastapi import APIRouter, Query

from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import CitiesResponse, CityMetric

router = APIRouter(tags=["Cities"])


@router.get("/cities", response_model=CitiesResponse)
def get_cities(
    segment: Optional[int] = Query(default=None, ge=0, le=3, description="Optional segment filter"),
) -> CitiesResponse:
    """Return city-wise customer distribution, revenue, orders, ratings, tickets, and segment mix."""
    store = get_data_store()

    cust_df = apply_dimension_filters(store.segmented_customers, segment=segment)
    orders_df = apply_dimension_filters(store.orders, segment=segment)
    reviews_df = apply_dimension_filters(store.reviews, segment=segment)
    tickets_df = apply_dimension_filters(store.tickets, segment=segment)

    total_customers = int(len(cust_df)) or 1
    total_revenue = float(orders_df["total_amount"].sum()) or 1.0

    city_cust = cust_df.groupby("city").agg(customers=("customer_id", "count"))
    city_orders = orders_df.groupby("city").agg(
        total_orders=("order_id", "count"),
        total_revenue=("total_amount", "sum"),
    )
    city_reviews = reviews_df.groupby("city").agg(average_rating=("rating", "mean"))
    city_tickets = tickets_df[tickets_df["status"] == "Open"].groupby("city").agg(open_tickets=("ticket_id", "count"))

    seg_pivot = (
        cust_df.groupby(["city", "segment"])
        .size()
        .unstack(fill_value=0)
    )

    cities_list: list[CityMetric] = []
    for city_name in sorted(city_cust.index.tolist()):
        c_count = int(city_cust.at[city_name, "customers"])
        o_count = int(city_orders.at[city_name, "total_orders"]) if city_name in city_orders.index else 0
        rev = float(city_orders.at[city_name, "total_revenue"]) if city_name in city_orders.index else 0.0
        aov = round(rev / o_count, 2) if o_count > 0 else 0.0
        avg_rating = (
            round(float(city_reviews.at[city_name, "average_rating"]), 2)
            if city_name in city_reviews.index
            else 0.0
        )
        open_tix = (
            int(city_tickets.at[city_name, "open_tickets"])
            if city_name in city_tickets.index
            else 0
        )

        seg_counts = {}
        for seg_id in [0, 1, 2, 3]:
            val = int(seg_pivot.at[city_name, seg_id]) if (city_name in seg_pivot.index and seg_id in seg_pivot.columns) else 0
            seg_counts[f"seg_{seg_id}"] = val

        cities_list.append(
            CityMetric(
                city=city_name,
                customers=c_count,
                customer_share_pct=round((c_count / total_customers) * 100, 2),
                total_orders=o_count,
                total_revenue=round(rev, 2),
                revenue_share_pct=round((rev / total_revenue) * 100, 2),
                average_order_value=aov,
                average_rating=avg_rating,
                open_tickets=open_tix,
                segment_counts=seg_counts,
            )
        )

    cities_list.sort(key=lambda c: c.total_revenue, reverse=True)
    return CitiesResponse(cities=cities_list)
