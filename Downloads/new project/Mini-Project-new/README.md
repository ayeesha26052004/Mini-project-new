# DR-AI-Clinic - Diabetic Retinopathy Detection Platform

AI-powered platform for detecting diabetic retinopathy from retinal fundus images using deep learning.

## Features

- 🔍 **Single Image Analysis** - Upload and analyze individual retinal images with detailed results
- 📊 **Bulk Prediction** - Process multiple images with analytics and CSV export
- 📈 **Visualizations** - Interactive charts and graphs for prediction analysis
- 🔐 **Authentication** - Secure user registration and login with JWT tokens
- 🌓 **Dark/Light Mode** - Switchable themes for comfortable viewing
- 🎯 **5-Class Detection** - No DR, Mild, Moderate, Severe, and PDR classification
- 🔥 **Heatmap Visualization** - See which regions influenced the AI's decision

## Tech Stack

### Backend
- **Framework**: FastAPI (Python)
- **Database**: PostgreSQL
- **Cache**: Redis
- **ML Framework**: FastAI + PyTorch
- **Authentication**: JWT tokens with bcrypt password hashing

### Frontend
- **Framework**: React + TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **State Management**: Zustand
- **Data Fetching**: React Query
- **Charts**: Recharts

## Quick Start with Docker

The easiest way to run the entire project is using our automated setup scripts:

### Automated Setup (Recommended)

**Windows (PowerShell):**
```powershell
.\setup.ps1
```

**Linux/Mac (Bash):**
```bash
chmod +x setup.sh
./setup.sh
```

The script will:
- ✅ Check Docker installation
- ✅ Create environment files from templates
- ✅ Start all services with Docker Compose
- ✅ Display access URLs

### Manual Setup

The easiest way to run the entire project is using Docker Compose:

### Prerequisites
- Docker Desktop installed ([Download here](https://www.docker.com/products/docker-desktop))
- Docker Compose (included with Docker Desktop)

### Setup & Run

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Mini-Project
   ```

2. **Place your ML model file**
   ```bash
   # Put your trained model in backend/model_files/
   # Expected file: export.pkl, stage-2.pth, or tmp.pth
   ```

3. **Start all services**
   ```bash
   docker-compose up --build
   ```

   This single command will:
   - Start PostgreSQL database
   - Start Redis cache
   - Run database migrations
   - Initialize the database
   - Start the FastAPI backend server
   - Start the React frontend development server

4. **Access the application**
   - **Frontend**: http://localhost:5173
   - **Backend API**: http://localhost:8000
   - **API Docs**: http://localhost:8000/docs

5. **Create your first account**
   - Go to http://localhost:5173
   - Click "Don't have an account? Sign up"
   - Create an account with a strong password

### Stopping the Application

```bash
docker-compose down
```

To also remove volumes (database data):
```bash
docker-compose down -v
```

## Production Deployment

For production use, we provide an optimized configuration with nginx for the frontend and multi-worker backend:

### Prerequisites
- Docker & Docker Compose
- Domain name (optional, for HTTPS)
- SSL certificates (recommended for production)

### Production Setup

1. **Create production environment file**
   ```bash
   # Create .env file in project root
   cp backend/.env.example .env
   
   # Edit .env and set:
   # - Strong SECRET_KEY
   # - Secure DB_PASSWORD
   # - Your domain in BACKEND_CORS_ORIGINS
   ```

2. **Start production services**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d --build
   ```

3. **Access the application**
   - Frontend: http://your-server-ip (port 80)
   - Backend API: http://your-server-ip:8000

### Production Configuration Notes

- **Frontend**: Built as static assets and served via nginx
- **Backend**: Runs with 4 uvicorn workers for better performance
- **Database**: PostgreSQL with persistent volumes
- **Redis**: Configured with AOF persistence
- **Security**: Update SECRET_KEY and DB_PASSWORD in .env
- **CORS**: Update BACKEND_CORS_ORIGINS with your domain

### HTTPS Setup (Recommended)

For HTTPS in production:

1. Obtain SSL certificates (Let's Encrypt recommended)
2. Update `frontend/nginx.conf` to listen on port 443
3. Add SSL certificate paths to nginx configuration
4. Update docker-compose.prod.yml to expose port 443

### Environment Variables for Production

Create a `.env` file in the project root:

```bash
# Database
DB_PASSWORD=your-secure-database-password

# Backend
SECRET_KEY=your-super-secret-key-min-32-characters-long

# Optional: Custom ports
# BACKEND_PORT=8000
# FRONTEND_PORT=80
```

### Stopping the Application

```bash
docker-compose down
```

To also remove volumes (database data):
```bash
docker-compose down -v
```

## Manual Setup (Without Docker)

### Backend Setup

1. **Install Python 3.11+**

2. **Create virtual environment**
   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

5. **Start PostgreSQL and Redis**
   ```bash
   # Using Docker:
   docker run -d -p 5432:5432 -e POSTGRES_PASSWORD=postgres postgres:15
   docker run -d -p 6379:6379 redis:7-alpine
   ```

6. **Run database migrations**
   ```bash
   alembic upgrade head
   python -m app.db.init_db
   ```

7. **Start the backend server**
   ```bash
   uvicorn app.main:create_app --factory --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. **Install Node.js 18+**

2. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

## Project Structure

```
.
├── backend/                 # FastAPI backend
│   ├── alembic/            # Database migrations
│   │   └── versions/       # Migration scripts
│   ├── app/
│   │   ├── api/            # API routes and endpoints
│   │   │   └── routes/     # Route handlers
│   │   ├── core/           # Core configuration
│   │   ├── db/             # Database setup
│   │   ├── models/         # SQLAlchemy models
│   │   ├── schemas/        # Pydantic schemas
│   │   ├── services/       # Business logic
│   │   ├── tasks/          # Background tasks
│   │   └── utils/          # Utility functions
│   ├── data/               # Dataset storage
│   ├── experiments/        # Training artifacts
│   │   ├── checkpoints/    # Model checkpoints
│   │   └── runs/           # Training runs
│   ├── model_files/        # Trained models (*.pkl, *.pth)
│   ├── tests/              # Unit tests
│   ├── .env.example        # Environment template
│   ├── Dockerfile          # Production Dockerfile
│   ├── alembic.ini         # Alembic configuration
│   ├── requirements.txt    # Python dependencies
│   └── pyproject.toml      # Project metadata
├── frontend/               # React + TypeScript frontend
│   ├── public/             # Static assets
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   └── store/          # Zustand stores
│   ├── .env.example        # Environment template
│   ├── Dockerfile          # Production Dockerfile (nginx)
│   ├── Dockerfile.dev      # Development Dockerfile
│   ├── nginx.conf          # Nginx configuration
│   ├── package.json        # Node dependencies
│   └── vite.config.ts      # Vite configuration
├── data/                   # Shared datasets (optional)
├── experiments/            # Shared experiments (optional)
├── .gitignore              # Git ignore rules
├── docker-compose.yml      # Development orchestration
├── docker-compose.prod.yml # Production orchestration
└── README.md               # This file
```

### Key Files

- **`backend/app/main.py`** - FastAPI application factory
- **`backend/app/core/config.py`** - Configuration settings
- **`backend/alembic/versions/`** - Database migration scripts
- **`frontend/src/App.tsx`** - Main React component
- **`frontend/src/services/api.ts`** - API client
- **`docker-compose.yml`** - Development environment
- **`docker-compose.prod.yml`** - Production environment

## Usage Guide

### Creating an Account

1. Navigate to the login page
2. Click "Don't have an account? Sign up"
3. Fill in your email and create a password meeting these requirements:
   - At least 8 characters
   - Contains uppercase letter
   - Contains lowercase letter
   - Contains number
   - Contains special character

### Single Image Analysis

1. Go to **Inference** page
2. Click "Choose File" and select a retinal fundus image
3. Click "Predict"
4. View results including:
   - Predicted severity class
   - Confidence score
   - Probability distribution
   - Risk assessment
   - Heatmap visualization

### Bulk Prediction

1. Go to **Bulk Prediction** page
2. Select multiple images (PNG or JPEG)
3. Click "Analyze"
4. View results in a table
5. Click "Show Analytics" to see visualizations
6. Export results to CSV

## API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Create new account
- `POST /api/v1/auth/login` - Login
- `GET /api/v1/auth/me` - Get current user

### Inference
- `POST /api/v1/inference/` - Run prediction on single image

### Health
- `GET /health` - Server health check

## Environment Variables

### Backend (.env)
```bash
DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/dr_ai_clinic
REDIS_URL=redis://localhost:6379/0
SECRET_KEY=your-secret-key-here
INFERENCE_MODEL_PATH=/app/model_files/export.pkl
BACKEND_CORS_ORIGINS=["http://localhost:5173"]
```

### Frontend
```bash
VITE_API_PROXY_TARGET=http://localhost:8000
```

## Model Information

The platform expects a FastAI trained model for diabetic retinopathy classification:
- **Input**: Retinal fundus images (RGB)
- **Output**: 5 classes (No_DR: 0, Mild: 1, Moderate: 2, Severe: 3, PDR: 4)
- **Format**: FastAI export (.pkl) or PyTorch checkpoint (.pth)

## Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `docker ps`
- Verify database credentials in `.env`
- Run migrations: `alembic upgrade head`

### Frontend shows API errors
- Ensure backend is running on port 8000
- Check CORS configuration
- Verify API proxy in `vite.config.ts`

### Model not loading
- Verify model file exists in `backend/model_files/`
- Check `INFERENCE_MODEL_PATH` environment variable
- Ensure model is FastAI compatible

### Docker issues
- Reset everything: `docker-compose down -v && docker-compose up --build`
- Check logs: `docker-compose logs backend` or `docker-compose logs frontend`

## Development

### Adding new features
1. Create a new branch: `git checkout -b feature/your-feature`
2. Backend changes go in `backend/app/`
3. Frontend changes go in `frontend/src/`
4. Database changes require new Alembic migration
5. Update tests and documentation
6. Submit a pull request

See [CONTRIBUTING.md](CONTRIBUTING.md) for detailed guidelines.

### Running tests
```bash
# Backend
cd backend
pytest
pytest --cov=app  # With coverage

# Frontend
cd frontend
npm test
npm run test:coverage
```

### Code Quality
```bash
# Backend formatting and linting
cd backend
black app/
isort app/
flake8 app/

# Frontend linting
cd frontend
npm run lint
npm run format
```

## Contributing

We welcome contributions! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for version history and changes.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- FastAI and PyTorch teams for the ML framework
- React and Vite teams for the frontend tools
- All contributors and users of this project

## Citation

If you use this project in your research or work, please cite:

```bibtex
@software{dr_ai_clinic_2024,
  title={DR-AI-Clinic: Diabetic Retinopathy Detection Platform},
  author={Abhay Prabhakar},
  year={2024},
  url={https://github.com/abhayprabhakar/Mini-Project}
}
```

## Support

For issues and questions:
- 📖 Check the [documentation](README.md)
- 🐛 Report bugs via [GitHub Issues](https://github.com/abhayprabhakar/Mini-Project/issues)
- 💬 Join discussions in [GitHub Discussions](https://github.com/abhayprabhakar/Mini-Project/discussions)
- 📧 Contact: your-email@example.com

## Roadmap

- [ ] Model training interface
- [ ] Advanced user management
- [ ] Email notifications
- [ ] Multi-language support
- [ ] Mobile app
- [ ] Advanced analytics
- [ ] DICOM image support
- [ ] Kubernetes deployment

---

**Built with ❤️ for better diabetic retinopathy detection**
