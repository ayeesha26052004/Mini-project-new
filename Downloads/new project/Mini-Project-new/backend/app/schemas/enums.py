"""Shared enumeration definitions for API schemas."""
from __future__ import annotations

from enum import Enum


class DatasetStatus(str, Enum):
    PENDING = "pending"
    READY = "ready"
    FAILED = "failed"


