# Deployment Guide

Complete guide for deploying the Event Social App backend to production.

## Pre-Deployment Checklist

See [LAUNCH_CHECKLIST.md](./LAUNCH_CHECKLIST.md) for the complete pre-launch checklist.

## Deployment Options

### Option 1: Docker (Recommended)

**Prerequisites:**
- Docker and Docker Compose installed
- Domain name configured
- SSL certificate (Let's Encrypt recommended)

**Steps:**

1. **Clone and Configure**
```bash
git clone <your-repo>
cd event-social-app/backend

# Copy production environment file
cp .env.production.example .env.production

# Edit .env.production with your settings
nano .env.production
```

2. **Generate Secrets**
```bash
# Generate secure JWT secrets (64+ characters each)
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

3. **Update docker-compose.yml**

Edit the `docker-compose.yml` file with your production values:
- Database password
- JWT secrets
- Port mappings
- Volume paths

4. **Build and Start**
```bash
# Build image
docker-compose build

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f
```

5. **Run Migrations**
```bash
docker exec -it backend-app-1 npm run migrate
```

6. **Verify Health**
```bash
curl http://localhost:3000/api/health
```

### Option 2: VPS/Cloud Server with PM2

**Prerequisites:**
- Ubuntu 20.04+ or similar Linux distribution
- Node.js 18+ installed
- PostgreSQL 14+ with PostGIS
- Redis 7+
- Domain name with DNS configured

**Steps:**

1. **Install Dependencies**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL with PostGIS
sudo apt install -y postgresql-14 postgresql-14-postgis-3

# Install Redis
sudo apt install -y redis-server

# Install PM2 globally
sudo npm install -g pm2
```

2. **Setup Database**
```bash
# Create database and user
sudo -u postgres psql
CREATE DATABASE event_social_db;
CREATE USER event_user WITH ENCRYPTED PASSWORD 'your-secure-password';
GRANT ALL PRIVILEGES ON DATABASE event_social_db TO event_user;
\c event_social_db
CREATE EXTENSION postgis;
\q
```

3. **Clone and Setup Application**
```bash
# Create app directory
sudo mkdir -p /var/www/event-social-backend
sudo chown $USER:$USER /var/www/event-social-backend

# Clone repository
cd /var/www/event-social-backend
git clone <your-repo> .

# Install dependencies
npm ci --only=production

# Configure environment
cp .env.production.example .env
nano .env
```

4. **Run Migrations**
```bash
npm run migrate
```

5. **Start with PM2**
```bash
# Start application
npm run pm2:start

# Save PM2 configuration
pm2 save

# Setup PM2 to start on boot
pm2 startup
# Follow the instructions shown
```

6. **Setup Nginx Reverse Proxy**
```bash
# Install Nginx
sudo apt install -y nginx

# Create Nginx configuration
sudo nano /etc/nginx/sites-available/event-social-backend
```

Add this configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }

    # WebSocket support
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/event-social-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

7. **Setup SSL with Let's Encrypt**
```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal is configured automatically
```

### Option 3: Managed Cloud Platform

#### AWS Elastic Beanstalk

1. Install AWS CLI and EB CLI
2. Configure `eb init` with your application
3. Create `.ebextensions` configuration
4. Deploy with `eb deploy`

#### Google Cloud Run

1. Build Docker image
2. Push to Google Container Registry
3. Deploy to Cloud Run
4. Configure environment variables

#### Azure App Service

1. Create App Service
2. Configure Docker deployment
3. Set environment variables
4. Deploy container

#### Heroku

1. Create Heroku app
2. Add PostgreSQL and Redis add-ons
3. Set environment variables
4. Deploy with Git push

## Post-Deployment

### 1. Verify Deployment

```bash
# Check health endpoint
curl https://your-domain.com/api/health

# Check logs
# Docker:
docker-compose logs -f

# PM2:
pm2 logs event-social-backend
```

### 2. Setup Monitoring

**PM2 Monitoring:**
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

**External Monitoring:**
- Setup UptimeRobot or similar for uptime monitoring
- Configure Sentry for error tracking (optional)
- Setup CloudWatch/Stackdriver logs

### 3. Backup Strategy

**Automated Database Backups:**
```bash
# Setup cron job for daily backups
crontab -e

# Add this line (runs at 2 AM daily)
0 2 * * * cd /var/www/event-social-backend && ./scripts/backup-db.sh
```

### 4. SSL Certificate Renewal

Certbot auto-renewal is configured by default. Verify:
```bash
sudo certbot renew --dry-run
```

### 5. Firewall Configuration

```bash
# UFW (Ubuntu)
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable
```

## Scaling

### Horizontal Scaling

1. **Load Balancer**: Add Nginx or cloud load balancer
2. **Multiple Instances**: Run multiple PM2 instances or containers
3. **Sticky Sessions**: Configure for WebSocket support
4. **Managed Database**: Use RDS, Cloud SQL, or similar
5. **Managed Redis**: Use ElastiCache, Memorystore, or similar

### Database Optimization

```sql
-- Add indexes for performance
CREATE INDEX CONCURRENTLY idx_events_start_time ON events(start_time);
CREATE INDEX CONCURRENTLY idx_messages_created ON messages(created_at);

-- Vacuum and analyze
VACUUM ANALYZE;
```

### Redis Optimization

- Enable persistence (AOF)
- Configure maxmemory policy
- Use Redis Cluster for high availability

## Troubleshooting

### Application Won't Start

```bash
# Check logs
pm2 logs event-social-backend --lines 100

# Check environment variables
pm2 env 0

# Restart
pm2 restart event-social-backend
```

### Database Connection Issues

```bash
# Test database connection
psql -h localhost -U event_user -d event_social_db

# Check PostgreSQL status
sudo systemctl status postgresql
```

### Redis Connection Issues

```bash
# Test Redis connection
redis-cli ping

# Check Redis status
sudo systemctl status redis
```

### High Memory Usage

```bash
# Check memory
pm2 monit

# Restart if needed
pm2 restart event-social-backend
```

## Rollback Procedure

```bash
# Revert to previous version
git log --oneline  # Find previous commit
git checkout <commit-hash>

# Restore database (if needed)
./scripts/restore-db.sh backups/your-backup.sql.gz

# Restart application
pm2 restart event-social-backend
# or
docker-compose restart app
```

## Security Best Practices

1. **Keep secrets in environment variables** - Never commit secrets
2. **Use strong passwords** - For database, Redis, JWT secrets
3. **Enable firewall** - Only allow necessary ports
4. **Regular updates** - Keep dependencies updated
5. **SSL/TLS** - Always use HTTPS in production
6. **Rate limiting** - Configure appropriate limits
7. **Monitoring** - Setup alerts for errors and downtime
8. **Backups** - Automated daily backups
9. **Access control** - Limit SSH access, use key-based auth
10. **Audit logs** - Review regularly for suspicious activity

## Maintenance

### Updates

```bash
# Pull latest code
git pull origin main

# Install dependencies
npm ci --only=production

# Run migrations
npm run migrate

# Restart
pm2 restart event-social-backend
```

### Database Maintenance

```bash
# Weekly vacuum
psql -U event_user -d event_social_db -c "VACUUM ANALYZE;"

# Check table sizes
psql -U event_user -d event_social_db -c "SELECT schemaname, tablename, pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size FROM pg_tables WHERE schemaname = 'public' ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;"
```

## Support

For deployment issues:
- Check logs first
- Review this documentation
- Check GitHub issues
- Contact support team

---

**Remember to:**
- Test thoroughly before deploying to production
- Have a rollback plan ready
- Monitor the application after deployment
- Keep documentation updated
