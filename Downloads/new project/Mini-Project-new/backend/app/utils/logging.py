"""Logging helpers for consistent formatting."""
from __future__ import annotations

import logging
from typing import Literal

LOG_FORMAT = "%(asctime)s | %(levelname)s | %(name)s | %(message)s"


def configure_logging(level: str | int | Literal["DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"]) -> None:
    """Configure root logging level and format.

    This avoids duplicate configuration when running under uvicorn/pytest.
    """

    if isinstance(level, str):
        level = level.upper()
    logging.basicConfig(level=level, format=LOG_FORMAT)
