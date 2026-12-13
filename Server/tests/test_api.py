from fastapi.testclient import TestClient

from Server.app.api.main import app

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/v1/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "ok"
    assert data["datasets"]["customers"] == 6000
    assert data["datasets"]["orders"] == 16000
    assert data["datasets"]["reviews"] == 8000
    assert data["datasets"]["tickets"] == 5000
    assert data["datasets"]["segmented_customers"] == 6000


def test_overview_and_filters():
    resp = client.get("/api/v1/overview")
    assert resp.status_code == 200
    data = resp.json()
    kpis = data["kpis"]
    assert kpis["total_customers"] == 6000
    assert kpis["total_orders"] == 16000
    assert kpis["total_revenue"] == 82410126.0
    assert abs(kpis["average_order_value"] - (82410126.0 / 16000)) < 0.05
    assert len(data["monthly_trend"]) == 24

    filtered = client.get("/api/v1/overview", params={"city": "Mumbai", "segment": 2})
    assert filtered.status_code == 200
    f_kpis = filtered.json()["kpis"]
    assert 0 < f_kpis["total_customers"] < 6000
    assert 0 < f_kpis["total_revenue"] < kpis["total_revenue"]


def test_segments_endpoint():
    resp = client.get("/api/v1/segments")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["segments"]) == 4
    assert sum(s["total_customers"] for s in data["segments"]) == 6000
    assert round(sum(s["total_revenue"] for s in data["segments"]), 2) == 82410126.0
    assert len(data["radar_profile"]) == 5
    assert len(data["scatter_sample"]) == 300


def test_cities_endpoint():
    resp = client.get("/api/v1/cities")
    assert resp.status_code == 200
    cities = resp.json()["cities"]
    assert len(cities) == 5
    assert sum(c["customers"] for c in cities) == 6000
    assert round(sum(c["total_revenue"] for c in cities), 2) == 82410126.0


def test_products_endpoint():
    resp = client.get("/api/v1/products")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["products"]) == 5
    assert sum(p["total_orders"] for p in data["products"]) == 16000
    assert round(sum(p["total_revenue"] for p in data["products"]), 2) == 82410126.0


def test_reviews_endpoint():
    resp = client.get("/api/v1/reviews")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_reviews"] == 8000
    assert sum(r["count"] for r in data["rating_distribution"]) == 8000
    assert sum(s["count"] for s in data["sentiment_split"]) == 8000
    assert len(data["by_product"]) == 5
    assert len(data["by_segment"]) == 4
    assert len(data["recent_reviews"]) == 12


def test_support_endpoint():
    resp = client.get("/api/v1/support")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total_tickets"] == 5000
    assert data["open_tickets"] + data["in_progress_tickets"] + data["resolved_tickets"] == 5000
    assert len(data["by_issue_type"]) == 5


def test_drift_endpoint():
    resp = client.get("/api/v1/drift")
    assert resp.status_code == 200
    data = resp.json()
    assert len(data["spending_groups"]) == 2
    assert sum(g["customer_count"] for g in data["spending_groups"]) == 6000
    assert sum(b["customers"] for b in data["revenue_histogram"]) == 6000
    assert sum(b["customers"] for b in data["spending_histogram"]) == 6000
    assert len(data["period_comparison"]) == 4
    assert len(data["statistical_tests"]) == 3


def test_customers_and_detail_endpoints():
    resp = client.get("/api/v1/customers", params={"page": 1, "page_size": 10, "city": "Pune"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 1164
    assert len(data["items"]) == 10
    first_id = data["items"][0]["customer_id"]

    detail = client.get(f"/api/v1/customers/{first_id}")
    assert detail.status_code == 200
    assert detail.json()["profile"]["customer_id"] == first_id

    missing = client.get("/api/v1/customers/999999")
    assert missing.status_code == 404
