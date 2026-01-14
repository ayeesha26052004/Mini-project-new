"""Utility to initialise the database with seed data."""
from __future__ import annotations

import asyncio

from sqlalchemy import select

from ..core.config import get_settings
from ..core.security import get_password_hash
from ..db.base import Base  # noqa: F401 - ensure models are registered
from ..db.session import AsyncSessionLocal
from ..models.user import User

settings = get_settings()


async def init() -> None:
    async with AsyncSessionLocal() as session:
        result = await session.execute(select(User).where(User.email == "admin@example.com"))
        admin = result.scalar_one_or_none()
        if admin is None:
            admin = User(
                email="admin@example.com",
                full_name="Administrator",
                hashed_password=get_password_hash("admin123"),
                role="admin",
            )
            session.add(admin)
            await session.commit()
            await session.refresh(admin)
            print("Created admin user admin@example.com / admin123")
        else:
            print("Admin user already exists")


if __name__ == "__main__":  # pragma: no cover - script entrypoint
    asyncio.run(init())
