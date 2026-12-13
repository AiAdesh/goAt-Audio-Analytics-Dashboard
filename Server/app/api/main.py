from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from Server.app.api.config import CORS_ORIGINS
from Server.app.api.data_loader import get_data_store
from Server.app.api.routers import (
    cities,
    customers,
    drift,
    overview,
    products,
    reviews,
    segments,
    support,
)
from Server.app.api.schemas import HealthResponse


@asynccontextmanager
async def lifespan(_: FastAPI):
    # Preload and cache all raw and processed CSV datasets on startup
    get_data_store()
    yield


app = FastAPI(
    title="goAt Audio Analytics API",
    description="Customer segmentation, revenue intelligence, review sentiment, support SLA, and data drift API for goAt Audio.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/v1/health", response_model=HealthResponse, tags=["Health"])
def health_check() -> HealthResponse:
    """Verify API availability and loaded dataset row counts."""
    store = get_data_store()
    return HealthResponse(
        status="ok",
        datasets={
            "customers": int(len(store.customers)),
            "orders": int(len(store.orders)),
            "reviews": int(len(store.reviews)),
            "tickets": int(len(store.tickets)),
            "segmented_customers": int(len(store.segmented_customers)),
        },
    )


API_PREFIX = "/api/v1"
app.include_router(overview.router, prefix=API_PREFIX)
app.include_router(segments.router, prefix=API_PREFIX)
app.include_router(cities.router, prefix=API_PREFIX)
app.include_router(products.router, prefix=API_PREFIX)
app.include_router(reviews.router, prefix=API_PREFIX)
app.include_router(support.router, prefix=API_PREFIX)
app.include_router(drift.router, prefix=API_PREFIX)
app.include_router(customers.router, prefix=API_PREFIX)
