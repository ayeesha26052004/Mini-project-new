"""Database session factories for async and sync contexts."""
from __future__ import annotations

from collections.abc import AsyncGenerator, Generator

from sqlalchemy import create_engine
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import Session, sessionmaker

from ..core.config import get_settings

settings = get_settings()

async_engine = create_async_engine(settings.DATABASE_URL, echo=settings.DEBUG, future=True)
AsyncSessionLocal = async_sessionmaker(async_engine, expire_on_commit=False)

sync_engine = create_engine(settings.SYNC_DATABASE_URL, echo=settings.DEBUG, future=True)
SessionLocal = sessionmaker(bind=sync_engine, autoflush=False, autocommit=False)


async def get_async_session() -> AsyncGenerator[AsyncSession, None]:
    """FastAPI dependency providing an async session."""

    async with AsyncSessionLocal() as session:
        yield session


def get_session() -> Generator[Session, None, None]:
    """Context manager yielding a synchronous session."""

    with SessionLocal() as session:
        yield session
