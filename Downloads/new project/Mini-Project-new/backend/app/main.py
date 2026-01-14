"""FastAPI application entrypoint."""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api.api_v1 import api_router
from .core.config import get_settings
from .utils.logging import configure_logging

settings = get_settings()
configure_logging(settings.LOG_LEVEL)


@asynccontextmanager
async def lifespan(app: FastAPI):  # pragma: no cover - lifecycle wiring
    """Run application startup/shutdown hooks."""
    logging.getLogger(__name__).info("Starting DR-AI-Clinic backend")
    yield
    logging.getLogger(__name__).info("Shutting down DR-AI-Clinic backend")


def create_app() -> FastAPI:
    """Application factory used by tests and ASGI servers."""

    application = FastAPI(title=settings.PROJECT_NAME, openapi_url=f"{settings.API_V1_STR}/openapi.json", lifespan=lifespan)

    if settings.BACKEND_CORS_ORIGINS:
        application.add_middleware(
            CORSMiddleware,
            allow_origins=settings.BACKEND_CORS_ORIGINS,
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    application.include_router(api_router, prefix=settings.API_V1_STR)

    @application.get("/health", tags=["health"])
    async def healthcheck() -> dict[str, str | bool]:
        """Simple health endpoint for uptime monitoring."""
        from pathlib import Path
        
        # Check if model file exists
        model_path = Path(settings.INFERENCE_MODEL_PATH)
        model_loaded = model_path.exists()
        
        # Try to get model name
        model_name = model_path.name if model_loaded else "Not configured"

        return {
            "status": "ok",
            "model_loaded": model_loaded,
            "model_name": model_name
        }

    return application


app = create_app()
