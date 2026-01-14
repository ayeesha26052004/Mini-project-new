"""Dataset management endpoints."""
from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy.ext.asyncio import AsyncSession

from ...api import deps
from ...models.user import User
from ...schemas.dataset import DatasetCreate, DatasetList, DatasetRead
from ...services import datasets as dataset_service

router = APIRouter()


@router.get("/", response_model=DatasetList)
async def list_all_datasets(session: AsyncSession = Depends(deps.get_db_session)) -> DatasetList:
    datasets = await dataset_service.list_datasets(session)
    return DatasetList(items=[DatasetRead.from_orm(ds) for ds in datasets], total=len(datasets))


@router.post("/", response_model=DatasetRead, status_code=status.HTTP_201_CREATED)
async def create_dataset(
    dataset_in: DatasetCreate,
    session: AsyncSession = Depends(deps.get_db_session),
    _: User = Depends(deps.get_current_user),
) -> DatasetRead:
    dataset = await dataset_service.create_dataset(session, dataset_in)
    return DatasetRead.from_orm(dataset)


@router.get("/{dataset_id}", response_model=DatasetRead)
async def get_dataset(dataset_id: uuid.UUID, session: AsyncSession = Depends(deps.get_db_session)) -> DatasetRead:
    dataset = await dataset_service.get_dataset(session, dataset_id)
    if dataset is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")
    return DatasetRead.from_orm(dataset)


@router.delete("/{dataset_id}", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
async def delete_dataset(
    dataset_id: uuid.UUID,
    session: AsyncSession = Depends(deps.get_db_session),
    _: User = Depends(deps.get_current_active_admin),
) -> Response:
    dataset = await dataset_service.get_dataset(session, dataset_id)
    if dataset is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Dataset not found")
    await dataset_service.delete_dataset(session, dataset)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
