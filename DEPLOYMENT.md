# Deployment Guide - AI Co-Pilot for CSC Operators

## 🚀 Deployment Options

### Option 1: Local Deployment (Development)

#### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
source venv/bin/activate  # Linux/Mac
pip install -r requirements.txt
python main.py
```

#### Frontend
```bash
cd frontend
npm install
npm start
```

---

### Option 2: Cloud Deployment

## Backend Deployment

### A. Deploy to Heroku

1. **Install Heroku CLI**
```bash
# Download from https://devcenter.heroku.com/articles/heroku-cli
```

2. **Create Heroku App**
```bash
cd backend
heroku login
heroku create csc-ai-copilot-backend
```

3. **Create Procfile**
```bash
echo "web: uvicorn main:app --host 0.0.0.0 --port $PORT" > Procfile
```

4. **Create runtime.txt**
```bash
echo "python-3.11.0" > runtime.txt
```

5. **Deploy**
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

6. **Open App**
```bash
heroku open
```

### B. Deploy to AWS EC2

1. **Launch EC2 Instance**
   - Ubuntu 22.04 LTS
   - t2.micro (free tier)
   - Open ports: 22, 80, 8000

2. **SSH into Instance**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

3. **Install Dependencies**
```bash
sudo apt update
sudo apt install python3-pip python3-venv nginx -y
```

4. **Clone and Setup**
```bash
git clone your-repo
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

5. **Run with Gunicorn**
```bash
pip install gunicorn
gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app --bind 0.0.0.0:8000
```

6. **Setup Nginx**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

7. **Create Systemd Service**
```bash
sudo nano /etc/systemd/system/csc-backend.service
```

```ini
[Unit]
Description=CSC AI Copilot Backend
After=network.target

[Service]
User=ubuntu
WorkingDirectory=/home/ubuntu/backend
Environment="PATH=/home/ubuntu/backend/venv/bin"
ExecStart=/home/ubuntu/backend/venv/bin/gunicorn -w 4 -k uvicorn.workers.UvicornWorker main:app --bind 0.0.0.0:8000

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl start csc-backend
sudo systemctl enable csc-backend
```

### C. Deploy to Railway

1. **Visit railway.app**
2. **Connect GitHub repo**
3. **Add environment variables**
4. **Deploy automatically**

---

## Frontend Deployment

### A. Deploy to Netlify

1. **Build Production**
```bash
cd frontend
npm run build
```

2. **Install Netlify CLI**
```bash
npm install -g netlify-cli
```

3. **Deploy**
```bash
netlify login
netlify deploy --prod --dir=build
```

4. **Configure Environment**
   - Add backend API URL in environment variables
   - Update CORS settings in backend

### B. Deploy to Vercel

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
cd frontend
vercel --prod
```

3. **Configure**
   - Add environment variables
   - Set build command: `npm run build`
   - Set output directory: `build`

### C. Deploy to AWS S3 + CloudFront

1. **Build Production**
```bash
npm run build
```

2. **Create S3 Bucket**
```bash
aws s3 mb s3://csc-ai-copilot-frontend
```

3. **Upload Files**
```bash
aws s3 sync build/ s3://csc-ai-copilot-frontend --acl public-read
```

4. **Enable Static Website Hosting**
   - Index document: index.html
   - Error document: index.html

5. **Create CloudFront Distribution**
   - Origin: S3 bucket
   - Enable HTTPS
   - Custom domain (optional)

---

## Database Deployment

### MongoDB Atlas (Recommended)

1. **Create Account**
   - Visit mongodb.com/cloud/atlas
   - Sign up for free tier

2. **Create Cluster**
   - Choose free M0 tier
   - Select region closest to users
   - Create cluster

3. **Create Database User**
   - Username: csc_admin
   - Password: (generate strong password)

4. **Whitelist IP**
   - Add 0.0.0.0/0 for all IPs (or specific IPs)

5. **Get Connection String**
```
mongodb+srv://csc_admin:<password>@cluster0.xxxxx.mongodb.net/csc_ai_copilot
```

6. **Update Backend**
```python
# In main.py or config.py
from pymongo import MongoClient

MONGO_URI = "mongodb+srv://csc_admin:<password>@cluster0.xxxxx.mongodb.net/"
client = MongoClient(MONGO_URI)
db = client.csc_ai_copilot
```

---

## Environment Variables

### Backend (.env)
```env
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/
SECRET_KEY=your-secret-key-here
ENVIRONMENT=production
CORS_ORIGINS=https://your-frontend-domain.com
```

### Frontend (.env)
```env
REACT_APP_API_URL=https://your-backend-domain.com
REACT_APP_ENV=production
```

---

## Docker Deployment

### Backend Dockerfile
```dockerfile
FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### Frontend Dockerfile
```dockerfile
FROM node:18-alpine as build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Docker Compose
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "3000:80"
    depends_on:
      - backend

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

**Run with Docker Compose:**
```bash
docker-compose up -d
```

---

## Performance Optimization

### Backend
1. **Enable Gzip Compression**
```python
from fastapi.middleware.gzip import GZipMiddleware
app.add_middleware(GZipMiddleware, minimum_size=1000)
```

2. **Add Caching**
```python
from fastapi_cache import FastAPICache
from fastapi_cache.backends.redis import RedisBackend
```

3. **Database Indexing**
```python
db.applications.create_index([("application_id", 1)])
db.applications.create_index([("operator_id", 1)])
```

### Frontend
1. **Code Splitting**
```javascript
const Dashboard = lazy(() => import('./pages/Dashboard'));
```

2. **Image Optimization**
   - Use WebP format
   - Lazy load images
   - Compress assets

3. **CDN for Static Assets**
   - Use CloudFront or Cloudflare

---

## Monitoring & Logging

### Backend Logging
```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
```

### Error Tracking
- Sentry.io for error monitoring
- LogRocket for session replay
- Google Analytics for usage tracking

---

## Security Checklist

- [ ] Enable HTTPS
- [ ] Set secure CORS origins
- [ ] Use environment variables for secrets
- [ ] Implement rate limiting
- [ ] Add authentication tokens
- [ ] Sanitize user inputs
- [ ] Enable database encryption
- [ ] Regular security updates
- [ ] Backup database regularly

---

## Scaling Strategy

### Horizontal Scaling
- Load balancer (AWS ELB, Nginx)
- Multiple backend instances
- Redis for session management

### Vertical Scaling
- Increase server resources
- Optimize database queries
- Add caching layer

---

## Backup Strategy

### Database Backup
```bash
# MongoDB backup
mongodump --uri="mongodb+srv://..." --out=/backup/$(date +%Y%m%d)

# Automated daily backup
0 2 * * * /usr/bin/mongodump --uri="..." --out=/backup/$(date +\%Y\%m\%d)
```

### Code Backup
- Git repository (GitHub/GitLab)
- Automated CI/CD pipeline
- Version tagging

---

## Cost Estimation

### Free Tier (Development)
- Backend: Heroku/Railway free tier
- Frontend: Netlify/Vercel free tier
- Database: MongoDB Atlas M0 (512MB)
- **Total: $0/month**

### Production (Small Scale)
- Backend: AWS EC2 t2.small ($17/month)
- Frontend: Netlify Pro ($19/month)
- Database: MongoDB Atlas M10 ($57/month)
- **Total: ~$93/month**

### Production (Medium Scale)
- Backend: AWS EC2 t3.medium ($30/month)
- Frontend: AWS CloudFront + S3 ($10/month)
- Database: MongoDB Atlas M30 ($250/month)
- Load Balancer: AWS ALB ($16/month)
- **Total: ~$306/month**

---

## Post-Deployment Checklist

- [ ] Test all API endpoints
- [ ] Verify frontend-backend connection
- [ ] Test form submission
- [ ] Check validation logic
- [ ] Test offline mode
- [ ] Verify language switching
- [ ] Load testing (100+ concurrent users)
- [ ] Mobile responsiveness
- [ ] Browser compatibility
- [ ] SSL certificate installed
- [ ] Monitoring setup
- [ ] Backup configured
- [ ] Documentation updated

---

## Support & Maintenance

### Regular Tasks
- Weekly: Check error logs
- Monthly: Update dependencies
- Quarterly: Security audit
- Yearly: Performance review

### Update Process
```bash
# Backend updates
pip install --upgrade -r requirements.txt

# Frontend updates
npm update
npm audit fix
```

---

**Deployment Complete! 🎉**

Your AI Co-Pilot for CSC Operators is now live and helping reduce application rejections!
