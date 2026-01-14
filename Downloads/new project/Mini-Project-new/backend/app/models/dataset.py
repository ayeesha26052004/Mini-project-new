"""Dataset metadata model."""
from __future__ import annotations

import uuid
from datetime import datetime
from enum import Enum

from sqlalchemy import DateTime, Enum as SAEnum, Integer, JSON, String
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import Mapped, mapped_column

from ..db.base_class import Base


class DatasetStatus(str, Enum):
    """Lifecycle states for datasets."""

    PENDING = "pending"
    READY = "ready"
    FAILED = "failed"


class Dataset(Base):
    """Represents datasets registered in the platform."""

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    description: Mapped[str | None] = mapped_column(String(1024), nullable=True)

    storage_path: Mapped[str] = mapped_column(String(512), nullable=False)
    samples: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    status: Mapped[DatasetStatus] = mapped_column(SAEnum(DatasetStatus), default=DatasetStatus.PENDING, nullable=False)

    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow)
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=datetime.utcnow, onupdate=datetime.utcnow)

    metadata_json: Mapped[dict] = mapped_column("metadata", JSON, nullable=False, default=dict)

