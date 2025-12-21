#!/bin/bash

# Deployment Script
# Automates the deployment process

set -e

echo "🚀 Starting deployment..."

# Pull latest code
echo "📥 Pulling latest code..."
git pull origin main

# Install dependencies
echo "📦 Installing dependencies..."
npm ci --only=production

# Run migrations
echo "🗄️  Running database migrations..."
npm run migrate

# Build if needed (for TypeScript projects)
# npm run build

# Restart application with PM2
echo "🔄 Restarting application..."
npm run pm2:restart

# Wait for health check
echo "⏳ Waiting for application to start..."
sleep 5

# Run health check
./scripts/health-check.sh

echo "✅ Deployment completed successfully!"

exit 0
