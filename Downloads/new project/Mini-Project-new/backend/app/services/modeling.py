"""Model architecture helpers for DINOv3 + MLP head."""
from __future__ import annotations

from pathlib import Path
from typing import Iterable

import timm
import torch
import torch.nn as nn


class Dinov3WithMLPHead(nn.Module):
    """Wrap a frozen DINOv3 backbone with a configurable MLP classifier."""

    def __init__(self, backbone: nn.Module, num_classes: int, hidden_layers: Iterable[int], dropout: float):
        super().__init__()
        self.backbone = backbone
        for parameter in self.backbone.parameters():
            parameter.requires_grad = False

        if hasattr(backbone, "reset_classifier"):
            backbone.reset_classifier(0)

        feat_dim = getattr(backbone, "num_features", 768)
        layers: list[nn.Module] = []
        in_features = feat_dim
        for hidden in hidden_layers:
            layers.append(nn.Linear(in_features, hidden))
            layers.append(nn.GELU())
            layers.append(nn.Dropout(dropout))
            in_features = hidden
        layers.append(nn.Linear(in_features, num_classes))
        self.classifier = nn.Sequential(*layers)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        features = self.backbone.forward_features(x)
        if isinstance(features, (list, tuple)):
            features = features[0]
        if features.ndim > 2:
            features = features.mean(dim=1)
        return self.classifier(features)


def load_dinov3_backbone(model_name: str = "vit_base_patch14_dino1024", *, device: torch.device | None = None) -> nn.Module:
    """Load a pretrained DINOv2/DINOv3-like backbone from timm."""

    try:
        backbone = timm.create_model(model_name, pretrained=True)
    except RuntimeError as exc:
        raise RuntimeError(
            "Failed to load DINO backbone via timm. Ensure the model weights are available or adjust the model_name."
        ) from exc

    if device is not None:
        backbone.to(device)
    backbone.eval()
    return backbone


def build_model(
    num_classes: int,
    hidden_layers: Iterable[int],
    dropout: float,
    model_name: str = "vit_base_patch14_dino1024",
    device: torch.device | None = None,
) -> Dinov3WithMLPHead:
    backbone = load_dinov3_backbone(model_name=model_name, device=device)
    model = Dinov3WithMLPHead(backbone, num_classes=num_classes, hidden_layers=hidden_layers, dropout=dropout)
    if device is not None:
        model.to(device)
    return model


def save_model(model: nn.Module, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    torch.save(model.state_dict(), path)
