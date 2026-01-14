#!/bin/bash

# DR-AI-Clinic Quick Start Script
# This script helps set up the development environment

set -e

echo "🚀 DR-AI-Clinic Quick Start Setup"
echo "=================================="
echo ""

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker Desktop first."
    echo "   Download: https://www.docker.com/products/docker-desktop"
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose is not available. Please install Docker Compose."
    exit 1
fi

echo "✅ Docker and Docker Compose are installed"
echo ""

# Check if .env.example files exist
if [ ! -f "backend/.env.example" ]; then
    echo "❌ backend/.env.example not found"
    exit 1
fi

if [ ! -f "frontend/.env.example" ]; then
    echo "❌ frontend/.env.example not found"
    exit 1
fi

# Create .env files if they don't exist
if [ ! -f "backend/.env" ]; then
    echo "📝 Creating backend/.env with development defaults..."
    
    # Generate a random secret key for development
    RANDOM_KEY="dev-secret-key-change-in-production-$RANDOM"
    
    # Create backend .env with safe development values
    cat > backend/.env << EOF
# Database Configuration
DATABASE_URL=postgresql+asyncpg://postgres:postgres@db:5432/dr_ai_clinic

# Redis Configuration
REDIS_URL=redis://redis:6379/0

# Security (auto-generated for development)
SECRET_KEY=$RANDOM_KEY
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS Origins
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
EOF
    
    echo "✅ Created backend/.env with development settings"
else
    echo "ℹ️  backend/.env already exists, skipping..."
fi

if [ ! -f "frontend/.env" ]; then
    echo "📝 Creating frontend/.env with development defaults..."
    
    # Create frontend .env
    cat > frontend/.env << EOF
# API Configuration
VITE_API_PROXY_TARGET=http://localhost:8000

# Application Settings
VITE_APP_NAME=DR-AI-Clinic
VITE_APP_VERSION=1.0.0
EOF
    
    echo "✅ Created frontend/.env"
else
    echo "ℹ️  frontend/.env already exists, skipping..."
fi

echo ""
echo "🐳 Starting Docker Compose..."
echo "This may take a few minutes on first run..."
echo ""

# Start Docker Compose
docker-compose up --build -d

echo ""
echo "⏳ Waiting for services to be healthy..."
sleep 10

# Check service health
if docker-compose ps | grep -q "Up (healthy)"; then
    echo "✅ Services are running!"
    echo ""
    echo "🎉 Setup Complete!"
    echo "=================="
    echo ""
    echo "📱 Frontend:  http://localhost:5173"
    echo "🔧 Backend:   http://localhost:8000"
    echo "📚 API Docs:  http://localhost:8000/docs"
    echo ""
    echo "Next steps:"
    echo "1. Open http://localhost:5173 in your browser"
    echo "2. Click 'Sign up' to create an account"
    echo "3. Upload an image to test inference"
    echo ""
    echo "To view logs: docker-compose logs -f"
    echo "To stop:      docker-compose down"
else
    echo "⚠️  Services are starting, please wait a moment..."
    echo ""
    echo "Check status with: docker-compose ps"
    echo "View logs with:    docker-compose logs -f"
fi
