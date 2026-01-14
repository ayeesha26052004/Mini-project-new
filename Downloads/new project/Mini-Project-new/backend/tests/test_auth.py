from __future__ import annotations

import pytest


@pytest.mark.asyncio
async def test_register_and_login(client):
    payload = {"email": "test@example.com", "password": "secret123", "full_name": "Test User"}

    register = await client.post("/api/v1/auth/register", json=payload)
    assert register.status_code == 201
    data = register.json()
    assert data["email"] == payload["email"]
    assert data["is_active"] is True

    login = await client.post(
        "/api/v1/auth/login",
        json={"email": payload["email"], "password": payload["password"]},
    )
    assert login.status_code == 200
    token = login.json()
    assert token["token_type"] == "bearer"
    assert isinstance(token["access_token"], str)

    profile = await client.get(
        "/api/v1/auth/me",
        headers={"Authorization": f"Bearer {token['access_token']}"},
    )
    assert profile.status_code == 200
    data = profile.json()
    assert data["email"] == payload["email"]
    assert data["is_active"] is True
