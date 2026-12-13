from typing import Optional

from fastapi import APIRouter, Query

from Server.app.api.config import SEGMENT_METADATA
from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import (
    IssueTypeMetric,
    MonthlyTicketPoint,
    SegmentTicketMetric,
    SupportResponse,
    TicketStatusMetric,
)

router = APIRouter(tags=["Support"])


@router.get("/support", response_model=SupportResponse)
def get_support(
    city: Optional[str] = Query(default=None, description="Optional city filter"),
    segment: Optional[int] = Query(default=None, ge=0, le=3, description="Optional segment filter"),
) -> SupportResponse:
    """Return support ticket breakdown by issue type, status, SLA resolution hours, and monthly trend."""
    store = get_data_store()

    tickets_df = apply_dimension_filters(store.tickets, city=city, segment=segment)
    total_tickets = int(len(tickets_df))
    denom = total_tickets or 1

    open_tickets = int((tickets_df["status"] == "Open").sum()) if total_tickets else 0
    in_progress_tickets = int((tickets_df["status"] == "In Progress").sum()) if total_tickets else 0
    resolved_tickets = int((tickets_df["status"] == "Resolved").sum()) if total_tickets else 0
    resolution_rate_pct = round((resolved_tickets / denom) * 100, 2) if total_tickets else 0.0

    avg_resolution_hours = (
        round(float(tickets_df["resolution_hours"].mean()), 2) if total_tickets else 0.0
    )
    median_resolution_hours = (
        round(float(tickets_df["resolution_hours"].median()), 2) if total_tickets else 0.0
    )

    by_status = [
        TicketStatusMetric(
            status=status_label,
            count=count_val,
            share_pct=round((count_val / denom) * 100, 2) if total_tickets else 0.0,
        )
        for status_label, count_val in [
            ("Resolved", resolved_tickets),
            ("In Progress", in_progress_tickets),
            ("Open", open_tickets),
        ]
    ]

    by_issue_type: list[IssueTypeMetric] = []
    if total_tickets > 0:
        issue_grp = (
            tickets_df.assign(
                is_open=(tickets_df["status"] == "Open").astype(int),
                is_in_progress=(tickets_df["status"] == "In Progress").astype(int),
                is_resolved=(tickets_df["status"] == "Resolved").astype(int),
            )
            .groupby("issue_type", as_index=False)
            .agg(
                total_tickets=("ticket_id", "count"),
                open_tickets=("is_open", "sum"),
                in_progress_tickets=("is_in_progress", "sum"),
                resolved_tickets=("is_resolved", "sum"),
                avg_resolution_hours=("resolution_hours", "mean"),
            )
            .sort_values("total_tickets", ascending=False)
        )
        for row in issue_grp.itertuples(index=False):
            by_issue_type.append(
                IssueTypeMetric(
                    issue_type=str(row.issue_type),
                    total_tickets=int(row.total_tickets),
                    open_tickets=int(row.open_tickets),
                    in_progress_tickets=int(row.in_progress_tickets),
                    resolved_tickets=int(row.resolved_tickets),
                    avg_resolution_hours=round(float(row.avg_resolution_hours), 2),
                )
            )

    monthly_trend: list[MonthlyTicketPoint] = []
    if total_tickets > 0:
        monthly_grp = (
            tickets_df.assign(
                month=tickets_df["created_at"].dt.to_period("M").astype(str),
                is_resolved=(tickets_df["status"] == "Resolved").astype(int),
            )
            .groupby("month", as_index=False)
            .agg(
                total_tickets=("ticket_id", "count"),
                resolved_tickets=("is_resolved", "sum"),
                avg_resolution_hours=("resolution_hours", "mean"),
            )
            .sort_values("month")
        )
        for row in monthly_grp.itertuples(index=False):
            monthly_trend.append(
                MonthlyTicketPoint(
                    month=row.month,
                    total_tickets=int(row.total_tickets),
                    resolved_tickets=int(row.resolved_tickets),
                    avg_resolution_hours=round(float(row.avg_resolution_hours), 2),
                )
            )

    by_segment: list[SegmentTicketMetric] = []
    if total_tickets > 0:
        seg_grp = (
            tickets_df.groupby("segment", as_index=False)
            .agg(
                total_tickets=("ticket_id", "count"),
                avg_resolution_hours=("resolution_hours", "mean"),
            )
            .sort_values("segment")
        )
        for row in seg_grp.itertuples(index=False):
            seg_id = int(row.segment)
            by_segment.append(
                SegmentTicketMetric(
                    segment=seg_id,
                    segment_name=SEGMENT_METADATA.get(seg_id, {}).get("name", f"Segment {seg_id}"),
                    total_tickets=int(row.total_tickets),
                    avg_resolution_hours=round(float(row.avg_resolution_hours), 2),
                )
            )

    return SupportResponse(
        total_tickets=total_tickets,
        open_tickets=open_tickets,
        in_progress_tickets=in_progress_tickets,
        resolved_tickets=resolved_tickets,
        resolution_rate_pct=resolution_rate_pct,
        avg_resolution_hours=avg_resolution_hours,
        median_resolution_hours=median_resolution_hours,
        by_issue_type=by_issue_type,
        by_status=by_status,
        monthly_trend=monthly_trend,
        by_segment=by_segment,
    )
