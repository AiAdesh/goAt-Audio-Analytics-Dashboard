from typing import Optional

from fastapi import APIRouter, Query

from Server.app.api.config import SEGMENT_METADATA
from Server.app.api.data_loader import apply_dimension_filters, get_data_store
from Server.app.api.schemas import (
    ProductRatingSummary,
    RatingCount,
    ReviewSample,
    ReviewsResponse,
    SegmentRatingSummary,
    SentimentSplit,
)

router = APIRouter(tags=["Reviews"])


@router.get("/reviews", response_model=ReviewsResponse)
def get_reviews(
    city: Optional[str] = Query(default=None, description="Optional city filter"),
    segment: Optional[int] = Query(default=None, ge=0, le=3, description="Optional segment filter"),
    product_id: Optional[str] = Query(default=None, description="Optional product_id filter"),
) -> ReviewsResponse:
    """Return customer review rating distributions, sentiment breakdown, and recent reviews."""
    store = get_data_store()

    reviews_df = apply_dimension_filters(store.reviews, city=city, segment=segment)
    if product_id and product_id.lower() != "all":
        reviews_df = reviews_df[reviews_df["product_id"] == product_id]

    total_reviews = int(len(reviews_df))
    average_rating = round(float(reviews_df["rating"].mean()), 2) if total_reviews > 0 else 0.0
    denom = total_reviews or 1

    # 1..5 rating distribution
    counts_by_rating = reviews_df["rating"].value_counts().to_dict()
    rating_distribution = [
        RatingCount(
            rating=star,
            count=int(counts_by_rating.get(star, 0)),
            share_pct=round((int(counts_by_rating.get(star, 0)) / denom) * 100, 2),
        )
        for star in [5, 4, 3, 2, 1]
    ]

    # Positive (4-5), Neutral (3), Negative (1-2) matching generate_reviews.py bands
    pos_count = int((reviews_df["rating"] >= 4).sum())
    neu_count = int((reviews_df["rating"] == 3).sum())
    neg_count = int((reviews_df["rating"] <= 2).sum())
    sentiment_split = [
        SentimentSplit(label="Positive (4-5★)", count=pos_count, share_pct=round((pos_count / denom) * 100, 2)),
        SentimentSplit(label="Neutral (3★)", count=neu_count, share_pct=round((neu_count / denom) * 100, 2)),
        SentimentSplit(label="Negative (1-2★)", count=neg_count, share_pct=round((neg_count / denom) * 100, 2)),
    ]

    by_product: list[ProductRatingSummary] = []
    if total_reviews > 0:
        prod_grp = (
            reviews_df.assign(is_positive=(reviews_df["rating"] >= 4).astype(int))
            .groupby(["product_id", "product_name"], as_index=False)
            .agg(
                average_rating=("rating", "mean"),
                review_count=("review_id", "count"),
                positive_rate=("is_positive", "mean"),
            )
            .sort_values("average_rating", ascending=False)
        )
        for row in prod_grp.itertuples(index=False):
            by_product.append(
                ProductRatingSummary(
                    product_id=str(row.product_id),
                    product_name=str(row.product_name),
                    average_rating=round(float(row.average_rating), 2),
                    review_count=int(row.review_count),
                    positive_pct=round(float(row.positive_rate) * 100, 2),
                )
            )

    by_segment: list[SegmentRatingSummary] = []
    if total_reviews > 0:
        seg_grp = (
            reviews_df.groupby("segment", as_index=False)
            .agg(
                average_rating=("rating", "mean"),
                review_count=("review_id", "count"),
            )
            .sort_values("segment")
        )
        for row in seg_grp.itertuples(index=False):
            seg_id = int(row.segment)
            by_segment.append(
                SegmentRatingSummary(
                    segment=seg_id,
                    segment_name=SEGMENT_METADATA.get(seg_id, {}).get("name", f"Segment {seg_id}"),
                    average_rating=round(float(row.average_rating), 2),
                    review_count=int(row.review_count),
                )
            )

    recent_df = reviews_df.sort_values("review_id", ascending=False).head(12)
    recent_reviews = [
        ReviewSample(
            review_id=int(row.review_id),
            customer_id=int(row.customer_id),
            product_name=str(row.product_name),
            rating=int(row.rating),
            review_text=str(row.review_text),
            city=str(row.city),
            segment=int(row.segment),
        )
        for row in recent_df.itertuples(index=False)
    ]

    return ReviewsResponse(
        average_rating=average_rating,
        total_reviews=total_reviews,
        rating_distribution=rating_distribution,
        sentiment_split=sentiment_split,
        by_product=by_product,
        by_segment=by_segment,
        recent_reviews=recent_reviews,
    )
