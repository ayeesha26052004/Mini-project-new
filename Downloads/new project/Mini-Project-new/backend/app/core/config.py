"""Application configuration via Pydantic settings."""
from __future__ import annotations

import json
from functools import lru_cache
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """Centralised application settings.

    Environment variables override defaults; see `.env.example` for reference.
    """

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=False, extra="ignore")

    API_V1_STR: str = "/api/v1"
    PROJECT_NAME: str = "DR-AI-Clinic"
    DEBUG: bool = True

    BACKEND_CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "http://localhost:8000", "http://127.0.0.1:8000"]

    DATABASE_URL: str = "postgresql+asyncpg://postgres:postgres@localhost:5432/dr_ai_clinic"
    SYNC_DATABASE_URL: str = "postgresql+psycopg://postgres:postgres@localhost:5432/dr_ai_clinic"

    MODELS_ROOT: Path = Path("model_files")
    RUNS_ROOT: Path = Path("experiments/runs")
    DATA_ROOT: Path = Path("data")

    JWT_SECRET_KEY: str = "CHANGE_ME"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24

    LOG_LEVEL: str = "INFO"

    INFERENCE_MODEL_PATH: Path = Path("model_files/export.pkl")
    INFERENCE_CLASS_NAMES: list[str] = ["No_DR", "Mild", "Moderate", "Severe", "PDR"]
    INFERENCE_HIDDEN_LAYERS: list[int] = [1024, 512]
    INFERENCE_DROPOUT: float = 0.3

    @field_validator("MODELS_ROOT", "RUNS_ROOT", "DATA_ROOT", mode="before")
    @classmethod
    def _ensure_path(cls, value: str | Path) -> Path:
        path = Path(value)
        path.mkdir(parents=True, exist_ok=True)
        return path

    @field_validator("INFERENCE_MODEL_PATH", mode="before")
    @classmethod
    def _coerce_model_path(cls, value: str | Path) -> Path:
        path = Path(value)
        path.parent.mkdir(parents=True, exist_ok=True)
        return path

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def _split_cors(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            stripped = value.strip()
            if stripped.startswith("[") and stripped.endswith("]"):
                try:
                    parsed = json.loads(stripped)
                    if isinstance(parsed, list):
                        return [str(item).strip() for item in parsed]
                except json.JSONDecodeError:
                    pass
            return [v.strip().strip('"').strip("'") for v in value.split(",") if v.strip()]
        return value

    @field_validator("INFERENCE_CLASS_NAMES", mode="before")
    @classmethod
    def _parse_class_names(cls, value: str | list[str]) -> list[str]:
        if isinstance(value, str):
            return [v.strip() for v in value.split(",") if v.strip()]
        return value

    @field_validator("INFERENCE_HIDDEN_LAYERS", mode="before")
    @classmethod
    def _parse_hidden_layers(cls, value: str | list[int]) -> list[int]:
        if isinstance(value, str):
            return [int(v.strip()) for v in value.split(",") if v.strip()]
        return value


@lru_cache(maxsize=1)
def get_settings() -> Settings:
    """Return a cached Settings instance."""

    return Settings()
