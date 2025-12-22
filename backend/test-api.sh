#!/bin/bash

echo "🧪 Testing Event Social App Backend API"
echo "========================================"
echo ""

BASE_URL="http://localhost:3000/api"

# Color codes
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Test health endpoint
echo -e "${BLUE}1. Testing Health Endpoint${NC}"
response=$(curl -s -w "\n%{http_code}" $BASE_URL/health)
http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" == "200" ]; then
    echo -e "${GREEN}✅ Health check passed${NC}"
    echo "$body" | python3 -m json.tool
else
    echo -e "${RED}❌ Health check failed (HTTP $http_code)${NC}"
fi
echo ""

# Test registration
echo -e "${BLUE}2. Testing User Registration${NC}"
registration_data='{
  "email": "test@example.com",
  "password": "TestPassword123!",
  "username": "testuser",
  "displayName": "Test User",
  "dateOfBirth": "1995-06-15"
}'

response=$(curl -s -w "\n%{http_code}" -X POST \
  -H "Content-Type: application/json" \
  -d "$registration_data" \
  $BASE_URL/auth/register)

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" == "201" ]; then
    echo -e "${GREEN}✅ Registration successful${NC}"
    echo "$body" | python3 -m json.tool
    
    # Extract token for next tests
    TOKEN=$(echo "$body" | python3 -c "import sys, json; print(json.load(sys.stdin)['data']['accessToken'])" 2>/dev/null)
else
    echo -e "${RED}❌ Registration failed (HTTP $http_code)${NC}"
    echo "$body" | python3 -m json.tool || echo "$body"
fi
echo ""

# Test events endpoint
echo -e "${BLUE}3. Testing Events Discovery${NC}"
response=$(curl -s -w "\n%{http_code}" "$BASE_URL/events?latitude=37.7749&longitude=-122.4194&radius=10")

http_code=$(echo "$response" | tail -n1)
body=$(echo "$response" | sed '$d')

if [ "$http_code" == "200" ]; then
    echo -e "${GREEN}✅ Events endpoint working${NC}"
    event_count=$(echo "$body" | python3 -c "import sys, json; data=json.load(sys.stdin); print(len(data.get('data', {}).get('events', [])))" 2>/dev/null || echo "0")
    echo "Found $event_count events"
else
    echo -e "${RED}❌ Events endpoint failed (HTTP $http_code)${NC}"
fi
echo ""

# Test protected endpoint if we have a token
if [ ! -z "$TOKEN" ]; then
    echo -e "${BLUE}4. Testing Protected Endpoint (Profile)${NC}"
    response=$(curl -s -w "\n%{http_code}" \
      -H "Authorization: Bearer $TOKEN" \
      $BASE_URL/profile)
    
    http_code=$(echo "$response" | tail -n1)
    body=$(echo "$response" | sed '$d')
    
    if [ "$http_code" == "200" ]; then
        echo -e "${GREEN}✅ Protected endpoint working${NC}"
        echo "$body" | python3 -m json.tool
    else
        echo -e "${RED}❌ Protected endpoint failed (HTTP $http_code)${NC}"
        echo "$body" | python3 -m json.tool || echo "$body"
    fi
    echo ""
fi

echo "========================================"
echo "✨ API Test Complete!"
