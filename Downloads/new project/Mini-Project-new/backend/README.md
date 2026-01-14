# DR-AI-Clinic Backend

This FastAPI service powers the Diabetic Retinopathy clinic application. It now focuses on secure dataset management and inference endpoints for a deployed DINOv3 + MLP classifier head.

## Features
- JWT-secured REST API built with FastAPI.
- Async SQLAlchemy stack targeting PostgreSQL in production (SQLite for tests).
- Config-driven loading of a pre-trained DINOv3 + MLP classifier head for inference.
- Inference service with heatmap explainability output.

## Quickstart

```bash
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn app.main:app --reload
```

### Configuring inference

- Place the exported PyTorch state dict for the classifier under the path defined by `INFERENCE_MODEL_PATH` (defaults to `experiments/checkpoints/deployed-model.pt`).
- Adjust `INFERENCE_CLASS_NAMES`, `INFERENCE_HIDDEN_LAYERS`, and `INFERENCE_DROPOUT` in environment variables if your deployment differs from the defaults.
- The application caches the model per device (CPU/GPU) and reloads automatically when the process restarts.

## Tests

```bash
.venv\Scripts\activate
pytest
```

## Database migrations

```bash
alembic upgrade head
alembic revision --autogenerate -m "Description"
```
