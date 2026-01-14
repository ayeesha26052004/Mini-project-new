# Production Deployment Guide

This guide walks you through deploying DR-AI-Clinic to a production server.

## Prerequisites

- Server with Ubuntu 20.04+ (or similar Linux distribution)
- Docker and Docker Compose installed
- Domain name (optional but recommended)
- SSL certificate (Let's Encrypt recommended)
- At least 4GB RAM
- At least 20GB disk space

## Quick Production Deployment

### 1. Clone the Repository

```bash
git clone https://github.com/abhayprabhakar/Mini-Project.git
cd Mini-Project
```

### 2. Set Up Environment Variables

Create a `.env` file in the project root:

```bash
# Database
DB_PASSWORD=your-very-strong-database-password

# Backend
SECRET_KEY=generate-a-secure-random-key-min-32-chars

# Optional: Custom ports
BACKEND_PORT=8000
FRONTEND_PORT=80
```

Generate a secure secret key:
```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

### 3. Place Your ML Model

```bash
# Copy your trained model to the backend/model_files directory
cp /path/to/your/model.pkl backend/model_files/export.pkl
# OR
cp /path/to/your/model.pth backend/model_files/stage-2.pth
```

### 4. Start Production Services

```bash
docker-compose -f docker-compose.prod.yml up -d --build
```

This will:
- Build optimized production images
- Start PostgreSQL with persistent storage
- Start Redis with AOF persistence
- Run database migrations automatically
- Start backend with 4 worker processes
- Build and serve frontend with nginx

### 5. Verify Deployment

```bash
# Check service status
docker-compose -f docker-compose.prod.yml ps

# View logs
docker-compose -f docker-compose.prod.yml logs -f

# Test health endpoint
curl http://localhost:8000/health
```

## SSL/HTTPS Setup (Recommended)

### Option 1: Let's Encrypt with Certbot

1. **Install Certbot**
   ```bash
   sudo apt-get update
   sudo apt-get install certbot
   ```

2. **Obtain Certificate**
   ```bash
   sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com
   ```

3. **Update nginx Configuration**

   Edit `frontend/nginx.conf`:
   ```nginx
   server {
       listen 443 ssl http2;
       server_name yourdomain.com www.yourdomain.com;
       
       ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
       
       # ... rest of configuration
   }
   
   server {
       listen 80;
       server_name yourdomain.com www.yourdomain.com;
       return 301 https://$server_name$request_uri;
   }
   ```

4. **Update docker-compose.prod.yml**
   ```yaml
   frontend:
     volumes:
       - /etc/letsencrypt:/etc/letsencrypt:ro
     ports:
       - "80:80"
       - "443:443"
   ```

5. **Rebuild and Restart**
   ```bash
   docker-compose -f docker-compose.prod.yml up -d --build
   ```

### Option 2: Reverse Proxy (nginx/Caddy on host)

Use a reverse proxy on the host machine to handle SSL:

**Example nginx config on host:**
```nginx
upstream backend {
    server localhost:8000;
}

upstream frontend {
    server localhost:5173;
}

server {
    listen 80;
    server_name yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com;
    
    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;
    
    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
    
    location /api {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## Firewall Configuration

```bash
# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# If using SSH
sudo ufw allow 22/tcp

# Enable firewall
sudo ufw enable
```

## Monitoring and Maintenance

### View Logs

```bash
# All services
docker-compose -f docker-compose.prod.yml logs -f

# Specific service
docker-compose -f docker-compose.prod.yml logs -f backend
docker-compose -f docker-compose.prod.yml logs -f frontend
```

### Restart Services

```bash
# Restart all
docker-compose -f docker-compose.prod.yml restart

# Restart specific service
docker-compose -f docker-compose.prod.yml restart backend
```

### Update Application

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose -f docker-compose.prod.yml up -d --build
```

### Backup Database

```bash
# Create backup
docker-compose -f docker-compose.prod.yml exec db pg_dump -U postgres dr_ai_clinic > backup_$(date +%Y%m%d).sql

# Restore backup
docker-compose -f docker-compose.prod.yml exec -T db psql -U postgres dr_ai_clinic < backup_20241109.sql
```

### Monitor Resources

```bash
# Check container resource usage
docker stats

# Check disk usage
docker system df
```

## Performance Tuning

### Backend Workers

Adjust the number of workers based on CPU cores:
```yaml
# In docker-compose.prod.yml
command: uvicorn app.main:create_app --factory --host 0.0.0.0 --port 8000 --workers 8
```

Rule of thumb: `(2 × CPU cores) + 1`

### Database Connection Pool

Update `backend/.env`:
```bash
DB_POOL_SIZE=20
DB_MAX_OVERFLOW=40
```

### Redis Memory Limit

In `docker-compose.prod.yml`:
```yaml
redis:
  command: redis-server --appendonly yes --maxmemory 512mb --maxmemory-policy allkeys-lru
```

## Security Checklist

- [ ] Strong `SECRET_KEY` and `DB_PASSWORD` set
- [ ] SSL/HTTPS enabled
- [ ] Firewall configured
- [ ] CORS origins limited to your domain
- [ ] Database not exposed to public
- [ ] Redis not exposed to public
- [ ] Regular security updates (`apt-get update && apt-get upgrade`)
- [ ] Docker images kept up to date
- [ ] Backups configured and tested
- [ ] Logs monitored

## Troubleshooting

### Backend Won't Start

```bash
# Check logs
docker-compose -f docker-compose.prod.yml logs backend

# Check if database is ready
docker-compose -f docker-compose.prod.yml exec db pg_isready -U postgres

# Manually run migrations
docker-compose -f docker-compose.prod.yml exec backend alembic upgrade head
```

### Frontend Shows 502 Error

```bash
# Check backend health
curl http://localhost:8000/health

# Restart backend
docker-compose -f docker-compose.prod.yml restart backend
```

### Database Connection Issues

```bash
# Check database is running
docker-compose -f docker-compose.prod.yml ps db

# Check database logs
docker-compose -f docker-compose.prod.yml logs db

# Verify credentials
docker-compose -f docker-compose.prod.yml exec backend env | grep DATABASE_URL
```

### Out of Disk Space

```bash
# Clean up unused Docker resources
docker system prune -a

# Remove old images
docker image prune -a
```

## Scaling Considerations

### Horizontal Scaling

For multiple backend instances:

1. Use external PostgreSQL and Redis (e.g., managed services)
2. Use shared storage for model files (NFS, S3, etc.)
3. Add load balancer in front of backend
4. Update docker-compose to run multiple backend replicas

### Vertical Scaling

- Increase server resources (CPU, RAM)
- Adjust worker counts accordingly
- Increase database connection pool

## CI/CD Integration

Example GitHub Actions workflow:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /path/to/Mini-Project
            git pull origin main
            docker-compose -f docker-compose.prod.yml up -d --build
```

## Support

For production deployment issues:
- Check logs first
- Review this guide thoroughly
- Open an issue with logs and configuration (redact secrets!)

---

**Remember:** Always test changes in a staging environment before deploying to production!
