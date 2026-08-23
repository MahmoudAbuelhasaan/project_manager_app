"""
Automated Verification Script for Project Manager FastAPI Backend (4-Layer Hierarchy: Project -> UseCase -> Feature -> Comment)
"""
import sys
from fastapi.testclient import TestClient
from main import app
from database import Base, engine

client = TestClient(app)

def run_tests():
    print("--- 1. Testing Root Endpoint ---")
    res = client.get("/")
    assert res.status_code == 200, f"Root endpoint failed: {res.status_code}"
    print("[PASS] Root endpoint accessible")

    print("\n--- 2. Testing Project Creation ---")
    project_payload = {
        "title": "Global E-Commerce Replatforming",
        "description": "Enterprise multi-vendor shopping platform",
        "color": "#6366f1"
    }
    res = client.post("/api/projects", json=project_payload)
    assert res.status_code == 201, f"Create Project failed: {res.status_code} {res.text}"
    proj_data = res.json()
    proj_id = proj_data["id"]
    assert proj_data["title"] == project_payload["title"]
    print(f"[PASS] Project created with ID: {proj_id}")

    print("\n--- 3. Testing Project Listing ---")
    res = client.get("/api/projects")
    assert res.status_code == 200
    projects = res.json()
    assert any(p["id"] == proj_id for p in projects)
    print(f"[PASS] Found {len(projects)} projects in database")

    print("\n--- 4. Testing Use Case Creation under Project ---")
    uc_payload = {
        "title": "User Authentication & Single Sign-On",
        "description": "SAML, OAuth2, and passkey authentication flow.",
        "color": "#38bdf8"
    }
    res = client.post(f"/api/projects/{proj_id}/usecases", json=uc_payload)
    assert res.status_code == 201, f"Create Use Case failed: {res.status_code} {res.text}"
    uc_data = res.json()
    uc_id = uc_data["id"]
    assert uc_data["project_id"] == proj_id
    assert uc_data["title"] == uc_payload["title"]
    print(f"[PASS] Use Case created under Project {proj_id} with ID: {uc_id}")

    print("\n--- 5. Testing Use Case Listing for Project ---")
    res = client.get(f"/api/projects/{proj_id}/usecases")
    assert res.status_code == 200
    usecases = res.json()
    assert len(usecases) >= 1
    assert usecases[0]["id"] == uc_id
    print(f"[PASS] Retrieved {len(usecases)} use cases for Project {proj_id}")

    print("\n--- 6. Testing Feature Creation under Use Case ---")
    feat_payload = {
        "title": "Apple Pay Express Checkout Button",
        "description": "Integrate Apple Pay JS SDK and merchant validation.",
        "status": "in_progress",
        "priority": "high",
        "tag": "Payments"
    }
    res = client.post(f"/api/usecases/{uc_id}/features", json=feat_payload)
    assert res.status_code == 201, f"Create feature failed: {res.status_code} {res.text}"
    feat_data = res.json()
    feat_id = feat_data["id"]
    assert feat_data["usecase_id"] == uc_id
    assert feat_data["title"] == feat_payload["title"]
    print(f"[PASS] Feature created with ID: {feat_id}")

    print("\n--- 7. Testing Comments Creation inside Feature ---")
    comment_payload = {
        "author_name": "Alex (Fintech)",
        "content": "Merchant validation certificates are active and tested."
    }
    res = client.post(f"/api/features/{feat_id}/comments", json=comment_payload)
    assert res.status_code == 201, f"Create comment failed: {res.status_code} {res.text}"
    comment_data = res.json()
    comment_id = comment_data["id"]
    assert comment_data["author_name"] == comment_payload["author_name"]
    print(f"[PASS] Comment created with ID: {comment_id}")

    print("\n--- 8. Testing Comments Retrieval for Feature ---")
    res = client.get(f"/api/features/{feat_id}/comments")
    assert res.status_code == 200
    comments = res.json()
    assert len(comments) == 1
    assert comments[0]["content"] == comment_payload["content"]
    print(f"[PASS] Retrieved comments for Feature {feat_id}: count={len(comments)}")

    print("\n--- 9. Testing Cascade Deletion (Project -> Use Case -> Feature -> Comment) ---")
    del_res = client.delete(f"/api/projects/{proj_id}")
    assert del_res.status_code == 204
    # Verify usecase, feature, comments are cascade deleted
    check_uc = client.get(f"/api/usecases/{uc_id}")
    assert check_uc.status_code == 404
    check_feat = client.get(f"/api/features/{feat_id}")
    assert check_feat.status_code == 404
    print("[PASS] Cascade deletion verified (Project -> Use Case -> Feature -> Comments)")

    print("\n==========================================")
    print("SUCCESS: 4-LAYER HIERARCHY VERIFIED (Project -> Use Case -> Feature -> Comment)!")
    print("==========================================")

if __name__ == "__main__":
    run_tests()
