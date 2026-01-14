#!/usr/bin/env pwsh
# DR-AI-Clinic Health Check Script

Write-Host "=================================" -ForegroundColor Cyan
Write-Host "DR-AI-Clinic Health Check" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Check if containers are running
Write-Host "[1/5] Checking Container Status..." -ForegroundColor Yellow
$containers = docker-compose ps --format json 2>$null | ConvertFrom-Json
if ($containers) {
    $runningCount = ($containers | Where-Object { $_.State -eq "running" }).Count
    $totalCount = $containers.Count
    Write-Host "      Running: $runningCount/$totalCount containers" -ForegroundColor Green
    
    foreach ($container in $containers) {
        $status = if ($container.Health -eq "healthy") { "OK" } elseif ($container.Health) { $container.Health } else { $container.State }
        $color = if ($status -eq "OK" -or $status -eq "healthy") { "Green" } elseif ($status -eq "running") { "Yellow" } else { "Red" }
        Write-Host "      - $($container.Service): $status" -ForegroundColor $color
    }
} else {
    Write-Host "      [ERROR] No containers running. Run: docker-compose up -d" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Check Backend Health
Write-Host "[2/5] Checking Backend API..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -UseBasicParsing -TimeoutSec 5
    $health = $response.Content | ConvertFrom-Json
    Write-Host "      Status: $($health.status)" -ForegroundColor Green
    Write-Host "      Model Loaded: $($health.model_loaded)" -ForegroundColor $(if ($health.model_loaded -eq $true) { "Green" } else { "Yellow" })
    if ($health.model_name) {
        Write-Host "      Model: $($health.model_name)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "      [ERROR] Backend not responding at http://localhost:8000" -ForegroundColor Red
    Write-Host "      Hint: Check logs with: docker-compose logs backend" -ForegroundColor Gray
}

Write-Host ""

# Check Frontend
Write-Host "[3/5] Checking Frontend..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "      Frontend is accessible" -ForegroundColor Green
        Write-Host "      Status Code: $($response.StatusCode)" -ForegroundColor Cyan
    }
} catch {
    Write-Host "      [ERROR] Frontend not accessible at http://localhost:5173" -ForegroundColor Red
    Write-Host "      Hint: Check logs with: docker-compose logs frontend" -ForegroundColor Gray
}

Write-Host ""

# Check Database
Write-Host "[4/5] Checking Database..." -ForegroundColor Yellow
$dbCheck = docker-compose exec -T db pg_isready -U postgres 2>$null
if ($LASTEXITCODE -eq 0) {
    Write-Host "      Database is ready" -ForegroundColor Green
} else {
    Write-Host "      [ERROR] Database not ready" -ForegroundColor Red
    Write-Host "      Hint: Check logs with: docker-compose logs db" -ForegroundColor Gray
}

Write-Host ""

# Check Redis
Write-Host "[5/5] Checking Redis..." -ForegroundColor Yellow
$redisCheck = docker-compose exec -T redis redis-cli ping 2>$null
if ($redisCheck -match "PONG") {
    Write-Host "      Redis is responding" -ForegroundColor Green
} else {
    Write-Host "      [ERROR] Redis not responding" -ForegroundColor Red
    Write-Host "      Hint: Check logs with: docker-compose logs redis" -ForegroundColor Gray
}

Write-Host ""
Write-Host "=================================" -ForegroundColor Cyan
Write-Host "Access URLs:" -ForegroundColor Cyan
Write-Host "  Frontend:  http://localhost:5173" -ForegroundColor White
Write-Host "  Backend:   http://localhost:8000" -ForegroundColor White
Write-Host "  API Docs:  http://localhost:8000/docs" -ForegroundColor White
Write-Host ""
Write-Host "Default Admin Login:" -ForegroundColor Cyan
Write-Host "  Email:     admin@example.com" -ForegroundColor White
Write-Host "  Password:  admin123" -ForegroundColor White
Write-Host "=================================" -ForegroundColor Cyan
