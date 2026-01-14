"""Primary API router that mounts versioned endpoints."""
from __future__ import annotations

from fastapi import APIRouter

from .routes import auth, datasets, inference

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(datasets.router, prefix="/datasets", tags=["datasets"])
api_router.include_router(inference.router, prefix="/inference", tags=["inference"])
