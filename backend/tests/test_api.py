from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    assert client.get("/health").json()["status"] == "ok"


def test_short_product_is_rejected_before_any_model_call():
    r = client.post("/research", json={"product": "short", "icp": "also short"})
    assert r.status_code == 422


def test_email_needs_approved_evidence():
    r = client.post("/email", json={"product": "An AI agent that qualifies B2B leads.", "company": "X", "evidence": []})
    assert r.status_code == 422


def test_cors_allows_the_frontend():
    r = client.options("/research", headers={"Origin": "http://localhost:3000", "Access-Control-Request-Method": "POST"})
    assert r.headers.get("access-control-allow-origin") == "http://localhost:3000"
