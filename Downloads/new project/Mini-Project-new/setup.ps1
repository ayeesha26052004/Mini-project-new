# DR-AI-Clinic Quick Start Script for Windows
# This script helps set up the development environment

Write-Host "DR-AI-Clinic Quick Start Setup" -ForegroundColor Cyan
Write-Host "===============================" -ForegroundColor Cyan
Write-Host ""

# Check if Docker is installed
try {
    docker --version | Out-Null
    Write-Host "[OK] Docker is installed" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker is not installed. Please install Docker Desktop first." -ForegroundColor Red
    Write-Host "        Download: https://www.docker.com/products/docker-desktop" -ForegroundColor Yellow
    exit 1
}

# Check if Docker Compose is available
try {
    docker-compose --version | Out-Null
    Write-Host "[OK] Docker Compose is installed" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Docker Compose is not available. Please install Docker Compose." -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check if .env.example files exist
if (-not (Test-Path "backend\.env.example")) {
    Write-Host "[ERROR] backend\.env.example not found" -ForegroundColor Red
    exit 1
}

if (-not (Test-Path "frontend\.env.example")) {
    Write-Host "[ERROR] frontend\.env.example not found" -ForegroundColor Red
    exit 1
}

# Create .env files if they don't exist
if (-not (Test-Path "backend\.env")) {
    Write-Host "[INFO] Creating backend\.env with development defaults..." -ForegroundColor Yellow
    
    # Generate random number for secret key
    $randomSuffix = Get-Random -Minimum 10000 -Maximum 99999
    
    # Create backend .env with safe development values
    $backendEnvContent = @"
# Database Configuration
DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/dr_ai_clinic

# Redis Configuration
REDIS_URL=redis://redis:6379/0

# Security (auto-generated for development)
SECRET_KEY=dev-secret-key-change-in-production-$randomSuffix
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS Origins (JSON array format)
BACKEND_CORS_ORIGINS=["http://localhost:5173","http://localhost:3000"]

# ML Model Configuration
INFERENCE_MODEL_PATH=/app/model_files/export.pkl

# Application Settings
PROJECT_NAME=DR-AI-Clinic
VERSION=1.0.0
DEBUG=true

# File Upload Settings
MAX_UPLOAD_SIZE=10485760
ALLOWED_IMAGE_EXTENSIONS=.jpg,.jpeg,.png

# Logging
LOG_LEVEL=INFO
"@
    
    Set-Content -Path "backend\.env" -Value $backendEnvContent -Encoding UTF8
    Write-Host "[OK] Created backend\.env with development settings" -ForegroundColor Green
} else {
    Write-Host "[INFO] backend\.env already exists, skipping..." -ForegroundColor Gray
}

if (-not (Test-Path "frontend\.env")) {
    Write-Host "[INFO] Creating frontend\.env with development defaults..." -ForegroundColor Yellow
    
    # Create frontend .env
    $frontendEnvContent = @"
# API Configuration
VITE_API_PROXY_TARGET=http://localhost:8000

# Application Settings
VITE_APP_NAME=DR-AI-Clinic
VITE_APP_VERSION=1.0.0
"@
    
    Set-Content -Path "frontend\.env" -Value $frontendEnvContent -Encoding UTF8
    Write-Host "[OK] Created frontend\.env" -ForegroundColor Green
} else {
    Write-Host "[INFO] frontend\.env already exists, skipping..." -ForegroundColor Gray
}

Write-Host ""
Write-Host "Starting Docker Compose..." -ForegroundColor Cyan
Write-Host "This may take a few minutes on first run..." -ForegroundColor Yellow
Write-Host ""

# Start Docker Compose
docker-compose up --build -d

Write-Host ""
Write-Host "Waiting for services to be healthy..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

# Check service health
$services = docker-compose ps
if ($services -match "Up.*healthy") {
    Write-Host "[OK] Services are running!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Setup Complete!" -ForegroundColor Green
    Write-Host "===============" -ForegroundColor Green
    Write-Host ""
    Write-Host "Frontend:  http://localhost:5173" -ForegroundColor Cyan
    Write-Host "Backend:   http://localhost:8000" -ForegroundColor Cyan
    Write-Host "API Docs:  http://localhost:8000/docs" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:" -ForegroundColor Yellow
    Write-Host "1. Open http://localhost:5173 in your browser"
    Write-Host "2. Click 'Sign up' to create an account"
    Write-Host "3. Upload an image to test inference"
    Write-Host ""
    Write-Host "Useful commands:" -ForegroundColor Yellow
    Write-Host "  View logs: docker-compose logs -f"
    Write-Host "  Stop:      docker-compose down"
    Write-Host "  Restart:   docker-compose restart"
} else {
    Write-Host "[WARNING] Services are starting, please wait a moment..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Check status with: docker-compose ps" -ForegroundColor Gray
    Write-Host "View logs with:    docker-compose logs -f" -ForegroundColor Gray
}
