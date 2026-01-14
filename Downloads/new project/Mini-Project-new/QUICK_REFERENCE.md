# DR-AI-Clinic Quick Reference

## 🚀 Quick Start

**Windows:**
```powershell
.\setup.ps1
```

**Linux/Mac:**
```bash
./setup.sh
```

## 📋 Common Commands

### Development
```bash
# Start development servers
docker-compose up

# Stop servers
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after changes
docker-compose up --build
```

### Production
```bash
# Start production
docker-compose -f docker-compose.prod.yml up -d --build

# Stop production
docker-compose -f docker-compose.prod.yml down

# View logs
docker-compose -f docker-compose.prod.yml logs -f
```

### Backend Only
```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
python -m app.db.init_db
uvicorn app.main:create_app --factory --reload
```

### Frontend Only
```bash
cd frontend
npm install
npm run dev
```

## 🌐 Access URLs

| Service | Development | Production |
|---------|------------|------------|
| Frontend | http://localhost:5173 | http://localhost |
| Backend | http://localhost:8000 | http://localhost:8000 |
| API Docs | http://localhost:8000/docs | http://localhost:8000/docs |

## 🗂️ Important Files

| File | Purpose |
|------|---------|
| `README.md` | Main documentation |
| `DEPLOYMENT.md` | Production deployment guide |
| `CONTRIBUTING.md` | Contribution guidelines |
| `CHANGELOG.md` | Version history |
| `.gitignore` | Git ignore rules |
| `docker-compose.yml` | Development orchestration |
| `docker-compose.prod.yml` | Production orchestration |
| `backend/.env.example` | Backend environment template |
| `frontend/.env.example` | Frontend environment template |

## 📦 Directory Structure

```
backend/
  app/              # Application code
  alembic/          # Database migrations
  model_files/      # ML models (.pkl, .pth)
  tests/            # Unit tests

frontend/
  src/
    components/     # React components
    pages/          # Page components
    services/       # API client
    store/          # State management
```

## 🔧 Environment Variables

### Backend (.env)
```bash
DATABASE_URL=postgresql+asyncpg://...
REDIS_URL=redis://...
SECRET_KEY=your-secret-key
INFERENCE_MODEL_PATH=/app/model_files/export.pkl
```

### Frontend (.env)
```bash
VITE_API_PROXY_TARGET=http://localhost:8000
```

## 🧪 Testing

```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm test
```

## 🗄️ Database

```bash
# Create migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback
alembic downgrade -1

# Backup
docker-compose exec db pg_dump -U postgres dr_ai_clinic > backup.sql

# Restore
docker-compose exec -T db psql -U postgres dr_ai_clinic < backup.sql
```

## 🔐 Security Checklist

- [ ] Strong SECRET_KEY set
- [ ] Strong DB_PASSWORD set
- [ ] SSL/HTTPS configured
- [ ] CORS origins limited
- [ ] Firewall configured
- [ ] Regular backups
- [ ] Logs monitored

## 📊 Model Files

Place your trained model in:
```
backend/model_files/
  ├── export.pkl      # FastAI export
  ├── stage-2.pth     # PyTorch checkpoint
  └── tmp.pth         # Alternative checkpoint
```

## 🐛 Troubleshooting

### Backend won't start
```bash
docker-compose logs backend
docker-compose restart backend
```

### Frontend shows errors
```bash
docker-compose logs frontend
docker-compose restart frontend
```

### Database issues
```bash
docker-compose logs db
docker-compose restart db
alembic upgrade head
```

### Clean everything
```bash
docker-compose down -v
docker system prune -a
docker-compose up --build
```

## 📞 Support

- 📖 Check README.md
- 🐛 GitHub Issues
- 💬 GitHub Discussions
- 📧 Email: your-email@example.com

## 🎯 Features

- ✅ Single image inference
- ✅ Bulk prediction with analytics
- ✅ User authentication
- ✅ Dark/Light themes
- ✅ Heatmap visualization
- ✅ CSV export
- ✅ Real-time health monitoring

## 📝 Default Credentials

First user must be created via signup.

**Password Requirements:**
- 8+ characters
- Uppercase letter
- Lowercase letter
- Number
- Special character

## 🔄 Update Application

```bash
git pull origin main
docker-compose down
docker-compose up --build
```

---

**For detailed information, see README.md and other documentation files.**
