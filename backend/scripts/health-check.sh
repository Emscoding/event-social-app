#!/bin/bash

# Health Check Script
# Checks if the application is running and healthy

set -e

# Configuration
HOST="${HOST:-localhost}"
PORT="${PORT:-3000}"
HEALTH_ENDPOINT="${HEALTH_ENDPOINT:-/api/health}"

URL="http://${HOST}:${PORT}${HEALTH_ENDPOINT}"

echo "Checking application health..."
echo "URL: $URL"

# Perform health check
RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" "$URL" || echo "000")

if [ "$RESPONSE" = "200" ]; then
  echo "✅ Application is healthy (HTTP $RESPONSE)"
  exit 0
else
  echo "❌ Application is unhealthy (HTTP $RESPONSE)"
  exit 1
fi
