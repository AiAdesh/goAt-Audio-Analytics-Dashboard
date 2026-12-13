from typing import List, Optional
from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    datasets: dict[str, int]


class OverviewKpis(BaseModel):
    total_customers: int
    total_revenue: float
    total_orders: int
    average_order_value: float
    total_units_sold: int
    average_rating: float
    total_reviews: int
    total_tickets: int
    open_tickets: int


class MonthlyTrendPoint(BaseModel):
    month: str
    revenue: float
    orders: int
    units: int
    avg_order_value: float


class FilterOptions(BaseModel):
    cities: List[str]
    segments: List[dict]


class OverviewResponse(BaseModel):
    kpis: OverviewKpis
    monthly_trend: List[MonthlyTrendPoint]
    filters: FilterOptions


class SegmentMetric(BaseModel):
    segment: int
    name: str
    tag: str
    description: str
    color: str
    total_customers: int
    customer_share_pct: float
    total_revenue: float
    revenue_share_pct: float
    average_age: float
    average_spending: float
    average_orders: float
    average_order_value: float
    average_quantity: float
    average_revenue_per_customer: float


class SegmentRadarPoint(BaseModel):
    metric: str
    seg_0: float
    seg_1: float
    seg_2: float
    seg_3: float


class SegmentScatterPoint(BaseModel):
    customer_id: int
    segment: int
    age: int
    total_orders: float
    total_revenue: float
    average_order_value: float
    total_spent: float
    city: str


class SegmentsResponse(BaseModel):
    segments: List[SegmentMetric]
    radar_profile: List[SegmentRadarPoint]
    scatter_sample: List[SegmentScatterPoint]


class CityMetric(BaseModel):
    city: str
    customers: int
    customer_share_pct: float
    total_orders: int
    total_revenue: float
    revenue_share_pct: float
    average_order_value: float
    average_rating: float
    open_tickets: int
    segment_counts: dict[str, int]


class CitiesResponse(BaseModel):
    cities: List[CityMetric]


class ProductMetric(BaseModel):
    product_id: str
    product_name: str
    unit_price: float
    total_orders: int
    units_sold: int
    total_revenue: float
    revenue_share_pct: float
    average_rating: float
    review_count: int


class ProductsResponse(BaseModel):
    products: List[ProductMetric]
    monthly_product_revenue: List[dict]


class RatingCount(BaseModel):
    rating: int
    count: int
    share_pct: float


class SentimentSplit(BaseModel):
    label: str
    count: int
    share_pct: float


class ProductRatingSummary(BaseModel):
    product_id: str
    product_name: str
    average_rating: float
    review_count: int
    positive_pct: float


class SegmentRatingSummary(BaseModel):
    segment: int
    segment_name: str
    average_rating: float
    review_count: int


class ReviewSample(BaseModel):
    review_id: int
    customer_id: int
    product_name: str
    rating: int
    review_text: str
    city: str
    segment: int


class ReviewsResponse(BaseModel):
    average_rating: float
    total_reviews: int
    rating_distribution: List[RatingCount]
    sentiment_split: List[SentimentSplit]
    by_product: List[ProductRatingSummary]
    by_segment: List[SegmentRatingSummary]
    recent_reviews: List[ReviewSample]


class IssueTypeMetric(BaseModel):
    issue_type: str
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    avg_resolution_hours: float


class TicketStatusMetric(BaseModel):
    status: str
    count: int
    share_pct: float


class MonthlyTicketPoint(BaseModel):
    month: str
    total_tickets: int
    resolved_tickets: int
    avg_resolution_hours: float


class SegmentTicketMetric(BaseModel):
    segment: int
    segment_name: str
    total_tickets: int
    avg_resolution_hours: float


class SupportResponse(BaseModel):
    total_tickets: int
    open_tickets: int
    in_progress_tickets: int
    resolved_tickets: int
    resolution_rate_pct: float
    avg_resolution_hours: float
    median_resolution_hours: float
    by_issue_type: List[IssueTypeMetric]
    by_status: List[TicketStatusMetric]
    monthly_trend: List[MonthlyTicketPoint]
    by_segment: List[SegmentTicketMetric]


class DriftGroupMetric(BaseModel):
    spending_group: str
    customer_count: int
    share_pct: float
    average_spending: float
    average_order_revenue: float


class HistogramBucket(BaseModel):
    bucket: str
    customers: int
    segment_0: int
    segment_1: int
    segment_2: int
    segment_3: int


class PeriodComparisonMetric(BaseModel):
    metric: str
    baseline_2025: float
    current_2026: float
    change_pct: float
    drift_status: str


class StatisticalDriftMetric(BaseModel):
    feature: str
    ks_statistic: float
    p_value: float
    psi: float
    drift_detected: bool
    status: str


class DriftResponse(BaseModel):
    spending_groups: List[DriftGroupMetric]
    revenue_histogram: List[HistogramBucket]
    spending_histogram: List[HistogramBucket]
    period_comparison: List[PeriodComparisonMetric]
    statistical_tests: List[StatisticalDriftMetric]


class CustomerRow(BaseModel):
    customer_id: int
    age: int
    city: str
    segment: int
    segment_name: str
    spending_group: str
    total_spent: float
    total_orders: int
    total_revenue: float
    average_order_value: float
    total_quantity: int


class CustomerListResponse(BaseModel):
    total: int
    page: int
    page_size: int
    total_pages: int
    items: List[CustomerRow]


class CustomerOrderItem(BaseModel):
    order_id: int
    product_id: str
    product_name: str
    order_date: str
    quantity: int
    unit_price: float
    total_amount: float


class CustomerReviewItem(BaseModel):
    review_id: int
    order_id: int
    product_name: str
    rating: int
    review_text: str


class CustomerTicketItem(BaseModel):
    ticket_id: int
    issue_type: str
    message: str
    status: str
    resolution_hours: int
    created_at: str


class CustomerDetailResponse(BaseModel):
    profile: CustomerRow
    orders: List[CustomerOrderItem]
    reviews: List[CustomerReviewItem]
    tickets: List[CustomerTicketItem]
