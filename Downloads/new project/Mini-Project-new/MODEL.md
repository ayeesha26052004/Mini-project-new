# Model Information - DR-AI-Clinic

## Overview

DR-AI-Clinic uses a **FastAI-based deep learning model** for diabetic retinopathy detection from retinal fundus images.

## Model Architecture

### Framework
- **Primary Framework**: FastAI v2.7+ (built on PyTorch)
- **Compatibility**: Supports both FastAI v1 and v2 exports with automatic legacy handling

### Model Type
The system supports two types of models:

#### 1. **Regression Model** (Recommended)
- **Output**: Single continuous value between 0.0 and 4.0
- **Conversion**: Raw value is rounded to nearest integer class
- **Classes**: 0 (No DR) → 4 (PDR)
- **Confidence Calculation**: Based on distance from rounded class
  - Exact integer value (e.g., 2.0) = ~95% confidence
  - Mid-point (e.g., 2.5) = ~55% confidence
- **Advantages**: 
  - Better captures severity gradation
  - More nuanced predictions
  - Confidence reflects uncertainty

#### 2. **Classification Model**
- **Output**: 5-class softmax probabilities
- **Classes**: Direct classification into 5 categories
- **Confidence**: Softmax probability of predicted class

### Model Components

```
Input Image (RGB Retinal Fundus)
    ↓
Preprocessing (Resize to 224×224, Normalize)
    ↓
Feature Extractor (CNN Backbone - typically ResNet/EfficientNet)
    ↓
MLP Head (Trainable layers: 1024 → 512 → output)
    ↓
Output: Either regression (1 value) or classification (5 probabilities)
```

## Model Files

### Expected Files

Place your model in: `backend/model_files/`

**Supported formats:**

1. **`export.pkl`** (Primary)
   - FastAI learner export
   - Contains full model + preprocessing
   - Most portable format

2. **`stage-2.pth`** (Optional)
   - PyTorch checkpoint for fine-tuned weights
   - Used alongside export.pkl
   - Loaded automatically if present

3. **`tmp.pth`** (Alternative)
   - Backup checkpoint name
   - Lower priority than stage-2.pth

### File Priority

```
1. export.pkl (with optional stage-2.pth or tmp.pth)
2. stage-2.pth (requires export.pkl in same directory)
3. tmp.pth (requires export.pkl in same directory)
```

## Classification System

### 5-Class Diabetic Retinopathy Grades

| Class Index | Label | Full Name | Description |
|-------------|-------|-----------|-------------|
| 0 | No_DR | No Diabetic Retinopathy | Healthy retina, no signs of DR |
| 1 | Mild | Mild NPDR | Microaneurysms only |
| 2 | Moderate | Moderate NPDR | More extensive microaneurysms, hemorrhages |
| 3 | Severe | Severe NPDR | Extensive hemorrhages, venous beading |
| 4 | PDR | Proliferative DR | Neovascularization, high risk complications |

### Regression Value Mapping

For regression models, the continuous output maps as follows:

```
0.0 - 0.5  → Class 0 (No_DR)
0.5 - 1.5  → Class 1 (Mild)
1.5 - 2.5  → Class 2 (Moderate)
2.5 - 3.5  → Class 3 (Severe)
3.5 - 4.0  → Class 4 (PDR)
```

**Example:**
- Raw output: 2.3 → Rounds to Class 2 (Moderate) with ~86% confidence
- Raw output: 1.9 → Rounds to Class 2 (Moderate) with ~72% confidence
- Raw output: 2.0 → Exactly Class 2 (Moderate) with ~95% confidence

## Preprocessing Pipeline

### Image Preprocessing

1. **Resize**: 224×224 pixels (standard for most CNNs)
2. **Normalization**: ImageNet statistics
   - Mean: [0.485, 0.456, 0.406]
   - Std: [0.229, 0.224, 0.225]
3. **Format**: RGB color space
4. **Data Type**: Float32 tensor

### Input Requirements

- **Format**: JPEG, PNG
- **Color**: RGB (3 channels)
- **Recommended Size**: 512×512 or higher
- **Quality**: High resolution retinal fundus images
- **Content**: Centered retina with visible optic disc and macula

## Inference Process

### 1. Image Loading
```python
image = PILImage.create(image_bytes)
```

### 2. Model Forward Pass

**For Regression Models:**
```python
raw_output = model(preprocessed_image)  # Single value
clamped_value = clamp(raw_output, 0.0, 4.0)
predicted_class = round(clamped_value)
```

**For Classification Models:**
```python
logits = model(preprocessed_image)  # 5 values
probabilities = softmax(logits)
predicted_class = argmax(probabilities)
```

### 3. Confidence Calculation

**Regression Model:**
- Distance-based confidence
- Closer to integer class = higher confidence
- Minimum confidence: 55%
- Maximum confidence: 95%

**Classification Model:**
- Direct from softmax probabilities
- Ranges from near 0% to near 100%

### 4. Output Format

```json
{
  "model_name": "export.pkl",
  "predicted_class": "Moderate",
  "confidence": 0.86,
  "probabilities": {
    "No_DR": 0.02,
    "Mild": 0.11,
    "Moderate": 0.86,
    "Severe": 0.01,
    "PDR": 0.00
  },
  "heatmap_png_base64": ""
}
```

## Model Training (External)

### Recommended Architecture

**Backbone Options:**
- ResNet34/50 (fast, good baseline)
- EfficientNet-B0/B4 (balanced)
- Vision Transformer (ViT) (state-of-the-art)

**Head Configuration:**
```python
# Default MLP head
[1024, 512] → output_size

# With dropout
Dropout(0.3) between layers
```

### Training Dataset

**Common Datasets:**
- **EyePACS**: 88k images, 5 DR grades
- **APTOS 2019**: 3.6k images, Kaggle competition
- **Messidor-2**: 1.7k images, clinical grades
- **DDR**: 13k images, multiple lesion annotations

### Training Configuration (Example)

```python
# Typical FastAI training
learn = vision_learner(
    dls,
    arch=resnet50,  # or efficientnet_b4
    loss_func=MSELossFlat(),  # for regression
    # OR
    loss_func=CrossEntropyLossFlat(),  # for classification
    metrics=[accuracy, cohen_kappa_score]
)

# Fine-tune
learn.fine_tune(
    epochs=20,
    base_lr=1e-4,
    freeze_epochs=3
)

# Export
learn.export('export.pkl')
```

## Model Loading & Compatibility

### FastAI Version Support

The system automatically handles:

✅ **FastAI v2.7+** (Current)
- Native support
- Full feature compatibility

✅ **FastAI v1.x** (Legacy)
- Automatic module aliasing
- Compatibility shims for deprecated classes
- FlattenedLoss wrapper for legacy loss functions

### Automatic Migration

The inference service includes:
- Legacy module path remapping
- Pickle unpickling compatibility
- Attribute stub generation for missing classes
- Graceful degradation for v1 exports

### Loading Process

```python
# 1. Install legacy shims
_install_legacy_shims()

# 2. Load model
learner = load_learner('export.pkl')

# 3. Load checkpoint (if present)
if checkpoint_exists:
    learner.load('stage-2')

# 4. Move to device
learner.to(device)

# 5. Set to eval mode
learner.eval()

# 6. Cache for reuse
_cached_learner = learner
```

## Performance Characteristics

### Inference Speed

**CPU:**
- Single image: ~200-500ms
- Batch (10 images): ~2-4s

**GPU (CUDA):**
- Single image: ~50-100ms
- Batch (10 images): ~300-600ms

### Memory Usage

- **Model Size**: ~100-300 MB (depends on backbone)
- **RAM per inference**: ~500 MB - 1 GB
- **GPU VRAM**: 2-4 GB (if available)

### Accuracy Benchmarks

Typical performance on test sets:
- **Accuracy**: 75-85%
- **Quadratic Weighted Kappa**: 0.80-0.90
- **Per-class F1**: 0.65-0.90 (varies by class)

## Configuration

### Environment Variables

```bash
# Model path
INFERENCE_MODEL_PATH=/app/model_files/export.pkl

# Class names (default)
INFERENCE_CLASS_NAMES=["No_DR","Mild","Moderate","Severe","PDR"]

# MLP Head architecture (for training reference)
INFERENCE_HIDDEN_LAYERS=[1024,512]
INFERENCE_DROPOUT=0.3
```

### Runtime Configuration

```python
# In app/core/config.py
class Settings(BaseSettings):
    INFERENCE_MODEL_PATH: Path = Path("model_files/export.pkl")
    INFERENCE_CLASS_NAMES: list[str] = [
        "No_DR", "Mild", "Moderate", "Severe", "PDR"
    ]
```

## Troubleshooting

### Model Not Loading

**Issue**: `Model not found` error

**Solutions:**
1. Check file exists: `ls backend/model_files/`
2. Verify path in .env: `INFERENCE_MODEL_PATH=/app/model_files/export.pkl`
3. Ensure file is readable: `chmod 644 backend/model_files/export.pkl`

### Legacy Export Issues

**Issue**: `Can't get attribute 'X' on module 'Y'`

**Solution**: The system auto-handles this. If persists:
1. Update FastAI: `pip install fastai>=2.7.16`
2. Re-export model with current FastAI version

### CUDA Out of Memory

**Issue**: GPU memory error

**Solutions:**
1. Reduce batch size
2. Use CPU mode: Inference auto-detects CUDA availability
3. Clear cache: `torch.cuda.empty_cache()`

### Wrong Predictions

**Issue**: All predictions same class or unrealistic

**Checks:**
1. Verify model was trained on similar data
2. Check preprocessing matches training
3. Ensure class names align with model output
4. Validate model export process

## Model Updates

### How to Replace Model

1. **Stop services:**
   ```bash
   docker-compose down
   ```

2. **Replace model file:**
   ```bash
   cp /path/to/new/export.pkl backend/model_files/export.pkl
   ```

3. **Restart services:**
   ```bash
   docker-compose up -d
   ```

4. **Verify:**
   ```bash
   curl http://localhost:8000/health
   # Should show: "model_loaded": true
   ```

### Model Versioning

For production deployments:
- Version model files: `export-v1.2.pkl`
- Update environment variable: `INFERENCE_MODEL_PATH`
- Keep old versions for rollback
- Test new model before deploying

## API Integration

### Health Check

```bash
curl http://localhost:8000/health
```

Response shows model status:
```json
{
  "status": "ok",
  "model_loaded": true,
  "model_name": "export.pkl"
}
```

### Inference Endpoint

```bash
curl -X POST http://localhost:8000/api/v1/inference/ \
  -H "Authorization: Bearer <token>" \
  -F "file=@retina_image.jpg"
```

## Future Enhancements

### Planned Features

- 🔄 **Heatmap Generation**: Grad-CAM visualization
- 🎯 **Ensemble Models**: Multiple model voting
- 📊 **Uncertainty Quantification**: Monte Carlo dropout
- 🔧 **Model Fine-tuning**: API for continuous learning
- 📈 **Performance Monitoring**: Prediction drift detection

### Research Directions

- Vision Transformers (ViT, DeiT, Swin)
- Self-supervised pre-training
- Multi-task learning (DR + lesion detection)
- Few-shot learning for rare classes

---

**For model training guides and dataset preparation, see the external documentation or research papers on diabetic retinopathy detection.**
