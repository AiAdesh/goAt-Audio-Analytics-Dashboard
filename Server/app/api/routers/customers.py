import math
from typing import Literal, Optional

from fastapi import APIRouter, HTTPException, Query

from Server.app.api.config import SEGMENT_METADATA
from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import (
    CustomerDetailResponse,
    CustomerListResponse,
    CustomerOrderItem,
    CustomerReviewItem,
    CustomerRow,
    CustomerTicketItem,
)

router = APIRouter(tags=["Customers"])

ALLOWED_SORT_FIELDS = {
    "customer_id",
    "age",
    "total_spent",
    "total_orders",
    "total_revenue",
    "average_order_value",
    "total_quantity",
}


def _to_customer_row(row) -> CustomerRow:
    seg_id = int(row.segment)
    return CustomerRow(
        customer_id=int(row.customer_id),
        age=int(row.age),
        city=str(row.city),
        segment=seg_id,
        segment_name=SEGMENT_METADATA.get(seg_id, {}).get("name", f"Segment {seg_id}"),
        spending_group=str(row.spending_group),
        total_spent=round(float(row.total_spent), 2),
        total_orders=int(row.total_orders),
        total_revenue=round(float(row.total_revenue), 2),
        average_order_value=round(float(row.average_order_value), 2),
        total_quantity=int(row.total_quantity),
    )


@router.get("/customers", response_model=CustomerListResponse)
def list_customers(
    page: int = Query(default=1, ge=1),
    page_size: int = Query(default=15, ge=5, le=100),
    city: Optional[str] = Query(default=None),
    segment: Optional[int] = Query(default=None, ge=0, le=3),
    spending_group: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None, description="Search by customer_id or city"),
    sort_by: str = Query(default="total_revenue"),
    sort_dir: Literal["asc", "desc"] = Query(default="desc"),
) -> CustomerListResponse:
    """Return paginated, searchable, sortable customer profiles."""
    store = get_data_store()
    df = apply_dimension_filters(store.segmented_customers, city=city, segment=segment)

    if spending_group and spending_group.lower() != "all":
        df = df[df["spending_group"] == spending_group]

    if search and search.strip():
        q = search.strip().lower()
        df = df[
            df["customer_id"].astype(str).str.contains(q, na=False)
            | df["city"].str.lower().str.contains(q, na=False)
        ]

    sort_col = sort_by if sort_by in ALLOWED_SORT_FIELDS else "total_revenue"
    df = df.sort_values(by=sort_col, ascending=(sort_dir == "asc"))

    total = int(len(df))
    total_pages = max(1, math.ceil(total / page_size))
    safe_page = min(page, total_pages)
    start = (safe_page - 1) * page_size
    page_df = df.iloc[start : start + page_size]

    return CustomerListResponse(
        total=total,
        page=safe_page,
        page_size=page_size,
        total_pages=total_pages,
        items=[_to_customer_row(r) for r in page_df.itertuples(index=False)],
    )


@router.get("/customers/{customer_id}", response_model=CustomerDetailResponse)
def get_customer_detail(customer_id: int) -> CustomerDetailResponse:
    """Return 360-degree view of a single customer including orders, reviews, and support tickets."""
    store = get_data_store()

    cust_match = store.segmented_customers[store.segmented_customers["customer_id"] == customer_id]
    if cust_match.empty:
        raise HTTPException(status_code=404, detail=f"Customer {customer_id} not found")

    profile = _to_customer_row(cust_match.iloc[0])

    orders_df = store.orders[store.orders["customer_id"] == customer_id].sort_values(
        "order_date", ascending=False
    )
    orders = [
        CustomerOrderItem(
            order_id=int(r.order_id),
            product_id=str(r.product_id),
            product_name=str(r.product_name),
            order_date=r.order_date.strftime("%Y-%m-%d"),
            quantity=int(r.quantity),
            unit_price=round(float(r.unit_price), 2),
            total_amount=round(float(r.total_amount), 2),
        )
        for r in orders_df.itertuples(index=False)
    ]

    reviews_df = store.reviews[store.reviews["customer_id"] == customer_id].sort_values(
        "review_id", ascending=False
    )
    reviews = [
        CustomerReviewItem(
            review_id=int(r.review_id),
            order_id=int(r.order_id),
            product_name=str(r.product_name),
            rating=int(r.rating),
            review_text=str(r.review_text),
        )
        for r in reviews_df.itertuples(index=False)
    ]

    tickets_df = store.tickets[store.tickets["customer_id"] == customer_id].sort_values(
        "created_at", ascending=False
    )
    tickets = [
        CustomerTicketItem(
            ticket_id=int(r.ticket_id),
            issue_type=str(r.issue_type),
            message=str(r.message),
            status=str(r.status),
            resolution_hours=int(r.resolution_hours),
            created_at=r.created_at.strftime("%Y-%m-%d"),
        )
        for r in tickets_df.itertuples(index=False)
    ]

    return CustomerDetailResponse(
        profile=profile,
        orders=orders,
        reviews=reviews,
        tickets=tickets,
    )
