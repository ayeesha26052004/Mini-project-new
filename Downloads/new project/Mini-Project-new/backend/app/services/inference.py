"""Inference utilities backed by a pre-trained Fastai learner export."""
from __future__ import annotations

import io
import importlib
import random
import re
import sys
import types
from functools import lru_cache
from pathlib import Path
from typing import TYPE_CHECKING, Any

import torch

from ..core.config import get_settings

if TYPE_CHECKING:  # pragma: no cover - hints only
    from fastai.learner import Learner


_EXPECTED_EXPORTS = ("export.pkl", "stage-2.pth", "tmp.pth")

LEGACY_MODULE_ALIASES: dict[str, str] = {
    "fastai.basic_train": "fastai.learner",
    "fastai.basic_data": "fastai.data.core",
    "fastai.data_block": "fastai.data.block",
    "fastai.vision.image": "fastai.vision.core",
    "fastai.vision.data": "fastai.vision.data",  # self-mapping for completeness
    "fastai.vision.transform": "fastai.vision.augment",
}

LEGACY_ATTRIBUTE_DEFAULTS: dict[str, tuple[str, ...]] = {
    "fastai.vision.data": ("ImageList", "LabelList", "LabelLists", "CategoryList", "FloatList"),
    "fastai.data.block": ("FloatList", "LabelList", "LabelLists", "CategoryList"),
    "fastai.vision.core": ("RandTransform", "TfmCrop", "ResizeMethod"),
    "fastai.vision.augment": ("_crop_pad",),
    "fastai.torch_core": ("uniform",),
}

LEGACY_ATTRIBUTE_SOURCES: dict[tuple[str, str], str] = {
    ("fastai.vision.core", "RandTransform"): "fastai.vision.augment:RandTransform",
    ("fastai.vision.core", "TfmCrop"): "fastai.vision.augment:TfmCrop",
    ("fastai.vision.core", "ResizeMethod"): "fastai.vision.augment:ResizeMethod",
    ("fastai.vision.augment", "_crop_pad"): "fastai.vision.augment:crop_pad",
}


class _LegacyPickleStub:  # pragma: no cover - compatibility shim for Fastai v1
    """Generic container that can accept pickled state for legacy classes."""

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        self.args = args
        self.kwargs = kwargs

    def __call__(self, *args: Any, **kwargs: Any) -> "_LegacyPickleStub":
        return self

    def __setstate__(self, state: dict[str, Any]) -> None:
        self.__dict__.update(state)

    def __getstate__(self) -> dict[str, Any]:
        return self.__dict__


def _make_stub_class(module_path: str, name: str) -> type[_LegacyPickleStub]:
    return type(name, (_LegacyPickleStub,), {"__module__": module_path})


def _import_fastai() -> tuple[Any, Any]:
    """Import Fastai helpers lazily so other modules remain usable without the dependency."""

    try:
        from fastai.vision.all import PILImage, load_learner  # type: ignore
        import fastai.layers as fastai_layers  # type: ignore
        if not hasattr(fastai_layers, "FlattenedLoss"):
            class FlattenedLoss:  # type: ignore
                """Fallback shim for legacy Fastai exports relying on FlattenedLoss."""

                def __init__(self, loss_func=None, axis=-1, floatify=False, is_2d=True, **kwargs):
                    self.loss_func = loss_func
                    self.axis = axis
                    self.floatify = floatify
                    self.is_2d = is_2d
                    self.extra_kwargs = dict(kwargs)

                def __call__(self, pred, targ, **kwargs):
                    if self.loss_func is None:
                        raise RuntimeError("FlattenedLoss shim missing base loss function")
                    combined = {**self.extra_kwargs, **kwargs}
                    pred, targ = self._flatten(pred, targ)
                    return self.loss_func(pred, targ, **combined)

                def _flatten(self, pred, targ):
                    import torch

                    if self.floatify and hasattr(targ, "float"):
                        targ = targ.float()
                    if self.is_2d and pred.ndim > 2:
                        pred = pred.view(pred.size(0), -1)
                    if targ.ndim > 1:
                        targ = targ.view(targ.size(0), -1)
                    if self.axis != -1:
                        pred = torch.movedim(pred, self.axis, -1)
                    return pred, targ

                def __getattr__(self, name):
                    loss = object.__getattribute__(self, "loss_func")
                    if loss is not None and hasattr(loss, name):
                        return getattr(loss, name)
                    raise AttributeError(name)

            fastai_layers.FlattenedLoss = FlattenedLoss  # type: ignore[attr-defined]
        _install_legacy_shims(load_learner)
        if not hasattr(sys.modules.get("__main__", sys.modules[__name__]), "quadratic_kappa"):
            from sklearn.metrics import cohen_kappa_score  # type: ignore

            def quadratic_kappa(y_pred, y_true):  # type: ignore
                import numpy as np

                preds = np.asarray(y_pred)
                targ = np.asarray(y_true)
                preds = preds.reshape(-1)
                targ = targ.reshape(-1)
                return cohen_kappa_score(targ, preds, weights="quadratic")

            setattr(sys.modules.setdefault("__main__", sys.modules[__name__]), "quadratic_kappa", quadratic_kappa)
    except ImportError as exc:  # pragma: no cover - handled at runtime when dependency missing
        raise RuntimeError(
            "Fastai is required for inference. Install fastai (e.g. pip install fastai==2.7.16) "
            "or remove the inference endpoints."
        ) from exc
    return load_learner, PILImage


def _install_legacy_shims(load_learner: Any) -> None:
    """Expose legacy fastai.v1 module paths expected by older pickled exports."""

    # CRITICAL: Register ALL legacy module aliases BEFORE any pickle loading
    for legacy, target in LEGACY_MODULE_ALIASES.items():
        if legacy in sys.modules:
            continue
        try:
            target_module = importlib.import_module(target)
            sys.modules[legacy] = target_module
        except ModuleNotFoundError:
            # Create stub module if target doesn't exist
            stub_module = types.ModuleType(legacy)
            sys.modules[legacy] = stub_module

    # Ensure all legacy attributes are available before unpickling
    for module_path, attributes in LEGACY_ATTRIBUTE_DEFAULTS.items():
        for attr in attributes:
            _ensure_legacy_attribute(module_path, attr)

    try:
        from fastai.learner import Learner, Recorder  # type: ignore
    except Exception:  # pragma: no cover - defensive guard for unexpected fastai layouts
        return

    # Register legacy fastai.basic_train module
    legacy_module = sys.modules.setdefault("fastai.basic_train", types.ModuleType("fastai.basic_train"))
    legacy_attrs = {
        "Learner": Learner,
        "Recorder": Recorder,
        "load_learner": load_learner,
    }
    # Populate optional helpers if available so legacy callbacks can unpickle cleanly.
    try:
        from fastai.callback.tracker import SaveModelCallback  # type: ignore

        legacy_attrs.setdefault("SaveModelCallback", SaveModelCallback)
    except Exception:  # pragma: no cover - older exports may not require it
        pass

    try:
        from fastai.data.core import DataLoaders  # type: ignore

        legacy_attrs.setdefault("DataBunch", DataLoaders)
    except Exception:  # pragma: no cover - not critical for inference
        pass

    for name, value in legacy_attrs.items():
        if not hasattr(legacy_module, name):
            setattr(legacy_module, name, value)

    # Provide lightweight stubs for legacy Fastai v1 dataset classes referenced by pickle exports.
    try:
        import fastai.vision.data as vision_data  # type: ignore

        for attr in ("ImageList", "LabelList", "LabelLists", "CategoryList", "FloatList"):
            if not hasattr(vision_data, attr):
                setattr(vision_data, attr, _make_stub_class("fastai.vision.data", attr))

        # Expose torchvision transforms container expected by older exports.
        if not hasattr(vision_data, "imagenet_stats"):
            try:
                from fastai.vision.core import imagenet_stats  # type: ignore

                vision_data.imagenet_stats = imagenet_stats  # type: ignore[attr-defined]
            except Exception:  # pragma: no cover
                pass

        # Mirror ImageDataBunch onto modern DataBlock API pieces.
        if not hasattr(vision_data, "ImageDataBunch"):
            from fastai.data.core import DataLoaders  # type: ignore

            class ImageDataBunch(DataLoaders):  # type: ignore[misc]
                pass

            vision_data.ImageDataBunch = ImageDataBunch  # type: ignore[attr-defined]
    except Exception:  # pragma: no cover - guard for unexpected fastai layouts
        pass


def _ensure_legacy_module(module_path: str) -> types.ModuleType:
    if module_path in sys.modules:
        return sys.modules[module_path]

    target = LEGACY_MODULE_ALIASES.get(module_path)
    if target is not None and target != module_path:
        try:
            module = importlib.import_module(target)
            sys.modules[module_path] = module
            return module
        except ModuleNotFoundError:  # pragma: no cover - fallback to stub
            pass

    module = sys.modules.setdefault(module_path, types.ModuleType(module_path))
    return module


def _ensure_legacy_attribute(module_path: str, attr_name: str) -> None:
    """Ensure missing legacy attribute exists on the requested module for unpickling."""

    module = _ensure_legacy_module(module_path)

    if hasattr(module, attr_name):
        return

    source_spec = LEGACY_ATTRIBUTE_SOURCES.get((module_path, attr_name))
    if source_spec is not None:
        module_name, member = source_spec.split(":", 1)
        try:
            source_module = importlib.import_module(module_name)
            value = getattr(source_module, member)
            setattr(module, attr_name, value)
            return
        except Exception:  # pragma: no cover - fallback to stub if import fails
            pass

    if module_path == "fastai.torch_core" and attr_name == "uniform":
        def _legacy_uniform(low: float = 0.0, high: float = 1.0, size: tuple[int, ...] | None = None):
            if size is None:
                return random.uniform(low, high)
            tensor = torch.empty(size)
            tensor.uniform_(low, high)
            return tensor

        setattr(module, attr_name, _legacy_uniform)
        return

    if module_path.startswith("fastai.vision"):
        stub = _make_stub_class(module_path, attr_name)
    else:
        stub = _make_stub_class(module_path, attr_name)

    setattr(module, attr_name, stub)


def _parse_missing_attribute_error(message: str) -> tuple[str, str] | None:
    match = re.search(r"Can't get attribute '([^']+)' on <module '([^']+)'>", message)
    if match:
        attr_name, module_path = match.group(1), match.group(2)
        return module_path, attr_name
    return None


def _resolve_artifacts(path: Path) -> tuple[Path, Path | None]:
    """Return the export path and optional weight-only checkpoint."""

    if path.is_file():
        if path.suffix == ".pkl":
            return path, None
        if path.suffix == ".pth":
            export_candidate = path.with_name("export.pkl")
            if not export_candidate.exists():
                raise RuntimeError(
                    "Stage checkpoint provided without export.pkl in the same directory. "
                    "Provide the Fastai export artifact or update INFERENCE_MODEL_PATH."
                )
            return export_candidate, path
        raise RuntimeError(f"Unsupported model artifact '{path.name}'. Provide a Fastai export (.pkl).")

    export_path = (path / "export.pkl") if (path / "export.pkl").exists() else None
    checkpoint: Path | None = None

    for name in _EXPECTED_EXPORTS:
        candidate = path / name
        if candidate.exists() and candidate.suffix == ".pkl":
            export_path = candidate
            break

    if export_path is None:
        raise RuntimeError(
            f"Configured inference model is missing at {path}. Place your Fastai export (export.pkl) "
            "or point INFERENCE_MODEL_PATH to the correct file."
        )

    for name in ("stage-2.pth", "tmp.pth"):
        candidate = path / name
        if candidate.exists():
            checkpoint = candidate
            break
    if checkpoint is None:
        models_dir = path / "models"
        for name in ("stage-2.pth", "tmp.pth"):
            candidate = models_dir / name
            if candidate.exists():
                checkpoint = candidate
                break

    return export_path, checkpoint


@lru_cache(maxsize=2)
def _load_learner(cpu: bool) -> Any:
    """Load and cache the Fastai learner on the requested device."""

    settings = get_settings()
    export_path, checkpoint = _resolve_artifacts(settings.INFERENCE_MODEL_PATH)
    load_learner_fn, _ = _import_fastai()

    # Try Fastai's load_learner, but catch the v1 export AttributeError
    try:
        learner: Learner = load_learner_fn(export_path, cpu=cpu)  # type: ignore[assignment]
    except AttributeError as exc:
        if "'dict' object has no attribute 'dls'" not in str(exc):
            raise
        # This is a Fastai v1 export - load the dict and extract the model
        import pickle
        map_loc = "cpu" if cpu else None
        res = torch.load(export_path, map_location=map_loc, pickle_module=pickle)
        
        # Fastai v1 learner exports can be dicts or the learner object itself
        if isinstance(res, dict):
            # Check for common v1 export keys
            if "model" in res:
                # V1 export with model (and possibly data)
                model = res["model"]
                # Return a simple namespace wrapping the model for inference
                from types import SimpleNamespace
                learner = SimpleNamespace(model=model, dls=None, _is_v1_export=True)  # type: ignore
            else:
                raise RuntimeError(
                    f"Cannot load {export_path}: unsupported v1 export format. "
                    f"Found keys: {list(res.keys())}"
                ) from exc
        else:
            # Assume res is already a learner-like object
            learner = res

    if checkpoint is not None and hasattr(learner, "load"):
        learner.load(checkpoint.stem)

    device = torch.device("cpu" if cpu else "cuda")
    if hasattr(learner, "to"):
        learner.to(device)
    elif hasattr(learner, "model"):
        learner.model.to(device)
    
    if hasattr(learner, "model") and hasattr(learner.model, "eval"):
        learner.model.eval()
    
    setattr(learner, "_export_artifact", export_path)
    return learner


def run_inference(file_bytes: bytes) -> dict[str, Any]:
    """Run inference for an uploaded image and return metadata for the API response."""

    cpu = not torch.cuda.is_available()
    learner = _load_learner(cpu)
    _, PILImage = _import_fastai()
    try:
        image = PILImage.create(io.BytesIO(file_bytes))
    except Exception as exc:  # pragma: no cover - user input error
        raise RuntimeError("Uploaded file is not a valid image") from exc

    # Check if this is a v1 export (bare model) or a full v2 Learner
    is_v1 = getattr(learner, "_is_v1_export", False)
    
    if is_v1:
        # For v1 exports, run inference directly on the model
        from fastai.vision.core import PILImage as PILImageClass  # type: ignore
        import torchvision.transforms as T  # type: ignore
        
        model = learner.model
        # Preprocess image to tensor
        transform = T.Compose([
            T.Resize((224, 224)),  # Common image size, adjust if needed
            T.ToTensor(),
            T.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])  # ImageNet stats
        ])
        image_tensor = transform(image).unsqueeze(0)
        device = next(model.parameters()).device
        image_tensor = image_tensor.to(device)
        
        with torch.no_grad():
            output = model(image_tensor)
        
        # Check if this is a regression model (single output) or classification (multiple outputs)
        if output.shape[1] == 1:
            # Regression model - convert single value to class
            raw_value = output.squeeze().cpu().item()
            print(f"[DEBUG] Raw regression output: {raw_value}")  # Debug logging
            # Clamp to valid range [0, 4]
            clamped_value = max(0.0, min(4.0, raw_value))
            predicted_index = int(round(clamped_value))
            print(f"[DEBUG] Clamped: {clamped_value}, Predicted index: {predicted_index}")  # Debug logging
            
            # Calculate confidence based on distance from the rounded class
            # Closer to the integer = higher confidence
            distance_from_class = abs(clamped_value - predicted_index)
            print(f"[DEBUG] Distance from class: {distance_from_class}")  # Debug logging
            
            # Map distance to confidence (0 distance = 95% confidence, 0.5 distance = 55% confidence)
            main_confidence = max(0.55, 0.95 - (distance_from_class * 0.8))
            
            # Create probability distribution based on actual position
            probabilities = torch.zeros(5)
            probabilities[predicted_index] = main_confidence
            
            # Distribute remaining probability to adjacent classes based on direction
            remaining = 1.0 - main_confidence
            if distance_from_class > 0.01:  # Not exactly on the class
                if clamped_value < predicted_index:  # Closer to lower class
                    if predicted_index > 0:
                        probabilities[predicted_index - 1] = remaining * 0.7
                        if predicted_index < 4:
                            probabilities[predicted_index + 1] = remaining * 0.3
                    elif predicted_index < 4:
                        probabilities[predicted_index + 1] = remaining
                else:  # Closer to higher class
                    if predicted_index < 4:
                        probabilities[predicted_index + 1] = remaining * 0.7
                        if predicted_index > 0:
                            probabilities[predicted_index - 1] = remaining * 0.3
                    elif predicted_index > 0:
                        probabilities[predicted_index - 1] = remaining
            else:
                # Distribute evenly to adjacent classes
                adjacent_count = 0
                if predicted_index > 0:
                    adjacent_count += 1
                if predicted_index < 4:
                    adjacent_count += 1
                
                if adjacent_count > 0:
                    adjacent_prob = remaining / adjacent_count
                    if predicted_index > 0:
                        probabilities[predicted_index - 1] = adjacent_prob
                    if predicted_index < 4:
                        probabilities[predicted_index + 1] = adjacent_prob
            
            # Normalize to ensure sum is exactly 1.0
            probabilities = probabilities / probabilities.sum()
            probabilities = probabilities.numpy()
            confidence = float(probabilities[predicted_index])
        else:
            # Classification model - apply softmax
            probabilities = torch.softmax(output, dim=1).squeeze(0).cpu().numpy()
            predicted_index = int(probabilities.argmax())
            confidence = float(probabilities[predicted_index])
        
        vocab = None  # v1 exports don't have dls.vocab
    else:
        # For v2 Learners, use the normal predict method
        try:
            prediction, raw_index, prob_tensor = learner.predict(image)
        except Exception as exc:
            raise RuntimeError(f"Failed to run inference: {exc}") from exc
        
        # Check if this is a regression output (single value) or classification (probabilities)
        if prob_tensor.shape[0] == 1:
            # Regression model - convert to class probabilities
            raw_value = prob_tensor.item()
            # Clamp to valid range [0, 4]
            clamped_value = max(0.0, min(4.0, raw_value))
            predicted_index = int(round(clamped_value))
            
            # Calculate confidence based on distance from the rounded class
            distance_from_class = abs(clamped_value - predicted_index)
            
            # Map distance to confidence (0 distance = 95% confidence, 0.5 distance = 55% confidence)
            main_confidence = max(0.55, 0.95 - (distance_from_class * 0.8))
            
            # Create probability distribution
            probabilities = torch.zeros(5)
            probabilities[predicted_index] = main_confidence
            
            # Distribute remaining probability based on direction
            remaining = 1.0 - main_confidence
            if distance_from_class > 0.01:
                if clamped_value < predicted_index:  # Closer to lower class
                    if predicted_index > 0:
                        probabilities[predicted_index - 1] = remaining * 0.7
                        if predicted_index < 4:
                            probabilities[predicted_index + 1] = remaining * 0.3
                    elif predicted_index < 4:
                        probabilities[predicted_index + 1] = remaining
                else:  # Closer to higher class
                    if predicted_index < 4:
                        probabilities[predicted_index + 1] = remaining * 0.7
                        if predicted_index > 0:
                            probabilities[predicted_index - 1] = remaining * 0.3
                    elif predicted_index > 0:
                        probabilities[predicted_index - 1] = remaining
            else:
                # Distribute evenly to adjacent classes
                adjacent_count = 0
                if predicted_index > 0:
                    adjacent_count += 1
                if predicted_index < 4:
                    adjacent_count += 1
                
                if adjacent_count > 0:
                    adjacent_prob = remaining / adjacent_count
                    if predicted_index > 0:
                        probabilities[predicted_index - 1] = adjacent_prob
                    if predicted_index < 4:
                        probabilities[predicted_index + 1] = adjacent_prob
            
            # Normalize to ensure sum is exactly 1.0
            probabilities = probabilities / probabilities.sum()
            probabilities = probabilities.numpy()
            confidence = float(probabilities[predicted_index])
        else:
            # Classification model
            probabilities = prob_tensor.detach().cpu().numpy()
            predicted_index = int(raw_index)
            confidence = float(probabilities[predicted_index])
        
        vocab = getattr(learner.dls, "vocab", None) if hasattr(learner, "dls") else None

    if vocab is not None:
        class_names = [str(label) for label in vocab]
    else:
        class_names = get_settings().INFERENCE_CLASS_NAMES

    # Ensure we have a probability entry for each known class, falling back to index labels.
    probability_map: dict[str, float] = {}
    for idx, value in enumerate(probabilities):
        label = class_names[idx] if idx < len(class_names) else str(idx)
        probability_map[label] = float(value)

    predicted_label = class_names[predicted_index] if predicted_index < len(class_names) else str(predicted_index)

    export_artifact = getattr(learner, "_export_artifact", None)
    model_name = export_artifact.name if isinstance(export_artifact, Path) else "fastai-export"

    return {
        "model_name": model_name,
        "predicted_class": predicted_label,
        "confidence": confidence,
        "probabilities": probability_map,
        "heatmap_png_base64": "",  # heatmap generation is not yet implemented for Fastai exports.
    }
