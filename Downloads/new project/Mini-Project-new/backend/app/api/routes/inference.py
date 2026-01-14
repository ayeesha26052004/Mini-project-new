"""Inference endpoints for synchronous predictions."""
from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status

from ...api import deps
from ...schemas.inference import InferenceResponse
from ...services import inference as inference_service

router = APIRouter()


@router.post("/", response_model=InferenceResponse)
async def run_inference(
    file: UploadFile = File(...),
    _: object = Depends(deps.get_current_user),
) -> InferenceResponse:
    file_bytes = await file.read()
    try:
        result = inference_service.run_inference(file_bytes)
    except RuntimeError as exc:  # model missing or encoding failure
        raise HTTPException(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, detail=str(exc)) from exc
    return InferenceResponse(**result)
