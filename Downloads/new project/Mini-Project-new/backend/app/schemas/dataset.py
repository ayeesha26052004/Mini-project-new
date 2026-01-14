"""Dataset schemas for request/response bodies."""
from __future__ import annotations

import uuid
from datetime import datetime

from pydantic import BaseModel, Field

from .enums import DatasetStatus


class DatasetBase(BaseModel):
    name: str = Field(..., example="eyepacs-train")
    description: str | None = Field(default=None, example="EyePACS training subset")


class DatasetCreate(DatasetBase):
    storage_path: str = Field(..., example="data/processed/eyepacs")
    metadata: dict = Field(default_factory=dict)
    samples: int = Field(default=0, ge=0)


class DatasetRead(DatasetBase):
    id: uuid.UUID
    storage_path: str
    metadata: dict = Field(alias="metadata_json")
    samples: int
    status: DatasetStatus
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True, "populate_by_name": True}


class DatasetList(BaseModel):
    items: list[DatasetRead]
    total: int
