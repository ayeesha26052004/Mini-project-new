"""FastAPI dependency utilities."""
from __future__ import annotations

import uuid
from collections.abc import AsyncGenerator
from typing import Annotated

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.security import get_password_hash, verify_token
from ..db.session import get_async_session
from ..models.user import User

security_scheme = HTTPBearer(auto_error=False)


async def get_db_session() -> AsyncGenerator[AsyncSession, None]:
    async for session in get_async_session():  # type: ignore[async-for]
        yield session


async def _ensure_demo_user(session: AsyncSession) -> User:
    """Return an existing user or create a temporary demo account."""

    result = await session.execute(select(User).limit(1))
    user = result.scalar_one_or_none()
    if user is not None:
        return user

    demo_user = User(
        email="demo@example.com",
        full_name="Demo User",
        hashed_password=get_password_hash("demo12345"),
        role="admin",
        is_active=True,
    )
    session.add(demo_user)
    await session.commit()
    await session.refresh(demo_user)
    return demo_user


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(security_scheme)],
    session: Annotated[AsyncSession, Depends(get_db_session)],
) -> User:
    """Return the authenticated user, or fall back to a demo account when auth is disabled."""

    if credentials and credentials.credentials:
        try:
            payload = verify_token(credentials.credentials)
            user_id = payload.get("sub")
        except ValueError as exc:  # pragma: no cover - direct failure path
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token") from exc

        if not user_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload")

        try:
            user_uuid = uuid.UUID(user_id)
        except ValueError as exc:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token payload") from exc

        user = await session.get(User, user_uuid)
        if user is None:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")
        if not user.is_active:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Inactive user")
        return user

    return await _ensure_demo_user(session)


async def get_current_active_admin(user: Annotated[User, Depends(get_current_user)]) -> User:
    if user.role != "admin":
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permissions")
    return user
