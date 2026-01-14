from __future__ import annotations

import pytest


@pytest.mark.asyncio
async def test_create_and_list_datasets(client):
    # First register and login to obtain token
    register = await client.post(
        "/api/v1/auth/register",
        json={"email": "dataset@example.com", "password": "secret123", "full_name": "Dataset User"},
    )
    assert register.status_code == 201

    login = await client.post(
        "/api/v1/auth/login",
        json={"email": "dataset@example.com", "password": "secret123"},
    )
    token = login.json()["access_token"]
    headers = {"Authorization": f"Bearer {token}"}

    create_response = await client.post(
        "/api/v1/datasets/",
        json={
            "name": "test-dataset",
            "description": "Synthetic dataset",
            "storage_path": "demo/test-dataset",
            "metadata": {"source": "unit-test"},
            "samples": 10,
        },
        headers=headers,
    )
    assert create_response.status_code == 201

    list_response = await client.get("/api/v1/datasets/", headers=headers)
    assert list_response.status_code == 200
    body = list_response.json()
    assert body["total"] >= 1
    assert any(item["name"] == "test-dataset" for item in body["items"])
