from __future__ import annotations

import asyncio
import shutil
from collections.abc import AsyncGenerator, Generator
from pathlib import Path

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, async_sessionmaker, create_async_engine

from app.core.config import Settings, get_settings
from app.db.base import Base
from app.main import create_app

TEST_DB_PATH = Path("test.db")
TEST_DATABASE_URL = f"sqlite+aiosqlite:///{TEST_DB_PATH}"


@pytest.fixture(scope="session")
def event_loop() -> Generator[asyncio.AbstractEventLoop, None, None]:
    loop = asyncio.new_event_loop()
    yield loop
    loop.close()


@pytest.fixture(scope="session", autouse=True)
def override_settings() -> Generator[None, None, None]:
    monkeypatch = pytest.MonkeyPatch()

    test_settings = Settings(
        DATABASE_URL="sqlite+aiosqlite:///./test.db",
        SYNC_DATABASE_URL="sqlite:///./test.db",
        JWT_SECRET_KEY="test-secret",
        BACKEND_CORS_ORIGINS=["http://testserver"],
        DEBUG=True,
        DATA_ROOT=Path("tests/data"),
        MODELS_ROOT=Path("tests/models"),
        RUNS_ROOT=Path("tests/runs"),
        INFERENCE_MODEL_PATH=Path("tests/models/dummy.pt"),
        INFERENCE_CLASS_NAMES=["No_DR", "Mild", "Moderate", "Severe", "PDR"],
        INFERENCE_HIDDEN_LAYERS=[1024, 512],
        INFERENCE_DROPOUT=0.3,
    )
    monkeypatch.setenv("DATABASE_URL", test_settings.DATABASE_URL)
    monkeypatch.setenv("SYNC_DATABASE_URL", test_settings.SYNC_DATABASE_URL)
    monkeypatch.setenv("JWT_SECRET_KEY", test_settings.JWT_SECRET_KEY)
    monkeypatch.setenv("BACKEND_CORS_ORIGINS", '["http://testserver"]')
    monkeypatch.setenv("DATA_ROOT", str(test_settings.DATA_ROOT))
    monkeypatch.setenv("MODELS_ROOT", str(test_settings.MODELS_ROOT))
    monkeypatch.setenv("RUNS_ROOT", str(test_settings.RUNS_ROOT))
    monkeypatch.setenv("INFERENCE_MODEL_PATH", str(test_settings.INFERENCE_MODEL_PATH))
    monkeypatch.setenv("INFERENCE_CLASS_NAMES", '["No_DR","Mild","Moderate","Severe","PDR"]')
    monkeypatch.setenv("INFERENCE_HIDDEN_LAYERS", "[1024,512]")
    monkeypatch.setenv("INFERENCE_DROPOUT", str(test_settings.INFERENCE_DROPOUT))
    get_settings.cache_clear()  # type: ignore[attr-defined]
    settings = get_settings()

    settings.INFERENCE_MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    settings.INFERENCE_MODEL_PATH.touch()

    yield

    monkeypatch.undo()


@pytest.fixture(scope="session")
async def async_engine() -> AsyncGenerator[AsyncEngine, None]:
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()

    engine = create_async_engine(TEST_DATABASE_URL, future=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    yield engine
    await engine.dispose()
    if TEST_DB_PATH.exists():
        TEST_DB_PATH.unlink()
    for path in ("tests/data", "tests/models", "tests/runs"):
        shutil.rmtree(path, ignore_errors=True)


@pytest.fixture
async def session(async_engine) -> AsyncGenerator[AsyncSession, None]:  # type: ignore[override]
    async_session = async_sessionmaker(async_engine, expire_on_commit=False)
    async with async_session() as session:
        yield session


@pytest.fixture
async def client(session: AsyncSession) -> AsyncGenerator[AsyncClient, None]:
    app = create_app()

    async def override_get_db_session() -> AsyncGenerator[AsyncSession, None]:
        yield session

    from app.api import deps

    app.dependency_overrides[deps.get_db_session] = override_get_db_session

    async with AsyncClient(app=app, base_url="http://testserver") as client:
        yield client

    app.dependency_overrides.clear()
