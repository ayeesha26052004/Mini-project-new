"""Dataset service functions."""
from __future__ import annotations

import uuid
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..core.config import get_settings
from ..models.dataset import Dataset, DatasetStatus
from ..schemas.dataset import DatasetCreate

settings = get_settings()


async def create_dataset(session: AsyncSession, dataset_in: DatasetCreate) -> Dataset:
    dataset = Dataset(
        name=dataset_in.name,
        description=dataset_in.description,
        storage_path=str(dataset_in.storage_path),
        metadata_json=dataset_in.metadata,
        samples=dataset_in.samples,
        status=DatasetStatus.PENDING,
    )

    dataset_path = Path(dataset.storage_path)
    if not dataset_path.is_absolute():
        dataset_path = settings.DATA_ROOT / dataset_path
    dataset_path.mkdir(parents=True, exist_ok=True)
    dataset.storage_path = str(dataset_path)

    session.add(dataset)
    await session.commit()
    await session.refresh(dataset)
    return dataset


async def get_dataset(session: AsyncSession, dataset_id: uuid.UUID) -> Dataset | None:
    return await session.get(Dataset, dataset_id)


async def list_datasets(session: AsyncSession) -> list[Dataset]:
    result = await session.execute(select(Dataset).order_by(Dataset.created_at.desc()))
    return list(result.scalars())


async def delete_dataset(session: AsyncSession, dataset: Dataset) -> None:
    await session.delete(dataset)
    await session.commit()
