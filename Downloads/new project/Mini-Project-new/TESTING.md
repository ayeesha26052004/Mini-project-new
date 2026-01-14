# Testing Guide - DR-AI-Clinic

This guide helps you verify that the entire application works correctly from a clean start.

## Complete Fresh Start Test

### Step 1: Clean Everything

Stop and remove all containers, volumes, and networks:

```powershell
# Stop all services
docker-compose down

# Remove everything including volumes (CAUTION: deletes database data)
docker-compose down -v

# Optional: Clean Docker system
docker system prune -f
```

### Step 2: Start Fresh

```powershell
# Build and start all services
docker-compose up --build -d

# Watch the startup process (optional)
docker-compose logs -f
```

### Step 3: Monitor Service Health

Wait about 60-90 seconds for all services to become healthy, then check:

```powershell
docker-compose ps
```

**Expected Output:**
```
NAME                  STATUS
draiclinic-backend    Up X minutes (healthy)
draiclinic-db         Up X minutes (healthy)
draiclinic-frontend   Up X minutes (healthy)
draiclinic-redis      Up X minutes (healthy)
```

All services should show **(healthy)** status.

### Step 4: Check Individual Service Logs

**Backend:**
```powershell
docker-compose logs backend --tail=50
```

✅ **Success indicators:**
- "Running database migrations..."
- "Initializing database..."
- "Created admin user admin@example.com / admin123"
- "Starting FastAPI server..."
- "Application startup complete"
- No error tracebacks

**Frontend:**
```powershell
docker-compose logs frontend --tail=20
```

✅ **Success indicators:**
- "VITE v5.x.x ready in XXX ms"
- "Local:   http://localhost:5173/"
- No compilation errors

**Database:**
```powershell
docker-compose logs db --tail=20
```

✅ **Success indicators:**
- "database system is ready to accept connections"
- No error messages

### Step 5: Test Backend API

**Test 1: Health Endpoint**
```powershell
curl http://localhost:8000/health
```

✅ **Expected:**
```json
{
  "status": "ok",
  "model_loaded": true,
  "model_name": "export.pkl"
}
```

**Test 2: API Documentation**
```powershell
curl http://localhost:8000/docs
```

✅ **Expected:** HTML response (OpenAPI/Swagger UI)

**Test 3: Login (Admin User)**
```powershell
curl -X POST http://localhost:8000/api/v1/auth/login `
  -H "Content-Type: application/json" `
  -d '{\"email\":\"admin@example.com\",\"password\":\"admin123\"}'
```

✅ **Expected:**
```json
{
  "access_token": "eyJ...",
  "token_type": "bearer"
}
```

### Step 6: Test Frontend

**Option A: Browser Test (Recommended)**

1. Open browser: http://localhost:5173
2. You should see the login page
3. Click "Sign up" - form should appear
4. Try to login with:
   - Email: `admin@example.com`
   - Password: `admin123`
5. After login, you should see the Dashboard

**Option B: Command Line Test**
```powershell
curl http://localhost:5173
```

✅ **Expected:** HTML response with "DR-AI-Clinic" in content

### Step 7: Full End-to-End Test

1. **Create a new user:**
   - Go to http://localhost:5173
   - Click "Don't have an account? Sign up"
   - Fill in:
     - Email: test@test.com
     - Password: Test123!@# (meets all requirements)
     - Full Name: Test User
   - Click "Sign Up"
   - Should auto-login and redirect to Dashboard

2. **Check Dashboard:**
   - API Status should show "Online" (green)
   - ML Model should show "Loaded" or "Not Loaded" (depending on model file)
   - Click "Check" button - status should refresh

3. **Test Inference Page:**
   - Click "Inference" in sidebar
   - Upload a retinal image (if you have one)
   - Click "Predict"
   - Should show results or error (if no model)

4. **Test Bulk Prediction:**
   - Click "Bulk Prediction" in sidebar
   - Try uploading multiple images
   - Should show upload interface

5. **Test Theme Toggle:**
   - Click sun/moon icon in sidebar
   - Theme should switch between light/dark

6. **Test Logout:**
   - Click "Logout" button
   - Should redirect to login page

## Quick Health Check Script

Save this as `check-health.ps1`:

```powershell
Write-Host "Checking DR-AI-Clinic Services..." -ForegroundColor Cyan
Write-Host ""

# Check if containers are running
Write-Host "1. Container Status:" -ForegroundColor Yellow
docker-compose ps

Write-Host ""
Write-Host "2. Backend Health:" -ForegroundColor Yellow
try {
    $health = curl -s http://localhost:8000/health | ConvertFrom-Json
    Write-Host "   Status: $($health.status)" -ForegroundColor Green
    Write-Host "   Model Loaded: $($health.model_loaded)" -ForegroundColor Green
} catch {
    Write-Host "   ERROR: Backend not responding" -ForegroundColor Red
}

Write-Host ""
Write-Host "3. Frontend Accessibility:" -ForegroundColor Yellow
try {
    $response = curl -s -I http://localhost:5173
    if ($response -match "200") {
        Write-Host "   Frontend is accessible" -ForegroundColor Green
    }
} catch {
    Write-Host "   ERROR: Frontend not accessible" -ForegroundColor Red
}

Write-Host ""
Write-Host "4. Database Connection:" -ForegroundColor Yellow
docker-compose exec -T db pg_isready -U postgres
if ($LASTEXITCODE -eq 0) {
    Write-Host "   Database is ready" -ForegroundColor Green
}

Write-Host ""
Write-Host "Access URLs:" -ForegroundColor Cyan
Write-Host "  Frontend:  http://localhost:5173"
Write-Host "  Backend:   http://localhost:8000"
Write-Host "  API Docs:  http://localhost:8000/docs"
```

Run it with:
```powershell
.\check-health.ps1
```

## Common Issues & Solutions

### Issue: Services show "starting" for too long

**Solution:**
```powershell
# Check logs for errors
docker-compose logs backend
docker-compose logs frontend

# Restart specific service
docker-compose restart backend
```

### Issue: Backend shows "unhealthy"

**Check healthcheck:**
```powershell
docker inspect draiclinic-backend | Select-String -Pattern "Health"
```

**Solution:** Wait 40-60 seconds (start period), or check logs for startup errors

### Issue: Frontend can't connect to backend

**Check network:**
```powershell
docker network inspect miniproject_draiclinic-network
```

**Solution:** Ensure both services are on same network

### Issue: Database connection failed

**Check database:**
```powershell
docker-compose exec db psql -U postgres -d dr_ai_clinic -c "\dt"
```

**Solution:** Ensure migrations ran successfully

### Issue: "Model not loaded" in dashboard

**Expected if no model file.** To add a model:
```powershell
# Copy your model file
cp path\to\your\model.pkl backend\model_files\export.pkl

# Restart backend to load it
docker-compose restart backend
```

## Performance Benchmarks

Expected startup times:
- Database ready: ~5-10 seconds
- Redis ready: ~2-5 seconds
- Backend healthy: ~40-60 seconds (includes migrations)
- Frontend healthy: ~50-70 seconds (includes build)

Expected response times:
- Health endpoint: <100ms
- Login: <500ms
- Dashboard load: <1s
- Inference (without model): <200ms

## Cleanup After Testing

To stop without removing data:
```powershell
docker-compose down
```

To completely clean up:
```powershell
# Remove everything
docker-compose down -v

# Remove images
docker-compose down --rmi all -v

# Clean Docker system
docker system prune -a -f
```

## Automated Test Suite

For automated testing, use:

```powershell
# Backend tests
docker-compose exec backend pytest

# Frontend tests
docker-compose exec frontend npm test
```

---

**✅ If all tests pass, your DR-AI-Clinic installation is working correctly!**
