"""Inference API schemas."""
from __future__ import annotations

from pydantic import BaseModel


class InferenceResponse(BaseModel):
    model_name: str
    predicted_class: str | int
    confidence: float
    probabilities: dict[str, float]
    heatmap_png_base64: str
