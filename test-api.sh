#!/bin/bash

# Test API Script for Job Queue System

echo "🧪 Testing Job Queue API"
echo "========================"
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000/api/v1"

# Test 1: Enqueue Email Job
echo -e "${BLUE}1. Testing Email Job...${NC}"
EMAIL_RESPONSE=$(curl -s -X POST "$BASE_URL/jobs/email" \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "user@example.com",
    "subject": "Welcome!",
    "templateName": "welcome",
    "templateData": { "name": "Alice" },
    "priority": "high"
  }')
echo "Response: $EMAIL_RESPONSE"
EMAIL_JOB_ID=$(echo $EMAIL_RESPONSE | grep -o '"jobId":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Email job enqueued: $EMAIL_JOB_ID${NC}"
echo ""

# Test 2: Enqueue Report Job
echo -e "${BLUE}2. Testing Report Job...${NC}"
REPORT_RESPONSE=$(curl -s -X POST "$BASE_URL/jobs/report" \
  -H 'Content-Type: application/json' \
  -d '{
    "reportType": "sales",
    "format": "csv",
    "startDate": "2025-01-01",
    "endDate": "2025-03-31",
    "requestedBy": "admin"
  }')
echo "Response: $REPORT_RESPONSE"
REPORT_JOB_ID=$(echo $REPORT_RESPONSE | grep -o '"jobId":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Report job enqueued: $REPORT_JOB_ID${NC}"
echo ""

# Test 3: Enqueue Export Job
echo -e "${BLUE}3. Testing Export Job...${NC}"
EXPORT_RESPONSE=$(curl -s -X POST "$BASE_URL/jobs/export" \
  -H 'Content-Type: application/json' \
  -d '{
    "entity": "orders",
    "filters": "{\"status\":\"completed\"}",
    "chunkSize": 500
  }')
echo "Response: $EXPORT_RESPONSE"
EXPORT_JOB_ID=$(echo $EXPORT_RESPONSE | grep -o '"jobId":"[^"]*' | cut -d'"' -f4)
echo -e "${GREEN}✓ Export job enqueued: $EXPORT_JOB_ID${NC}"
echo ""

# Wait a bit for processing
echo "⏳ Waiting 2 seconds for job processing..."
sleep 2
echo ""

# Test 4: Check Email Job Status
if [ ! -z "$EMAIL_JOB_ID" ]; then
  echo -e "${BLUE}4. Checking Email Job Status...${NC}"
  STATUS_RESPONSE=$(curl -s "$BASE_URL/jobs/email-queue/$EMAIL_JOB_ID/status")
  echo "Response: $STATUS_RESPONSE"
  echo ""
fi

# Test 5: Get Metrics
echo -e "${BLUE}5. Getting Queue Metrics...${NC}"
METRICS_RESPONSE=$(curl -s "$BASE_URL/metrics")
echo "Response: $METRICS_RESPONSE"
echo ""

echo -e "${GREEN}✅ All tests completed!${NC}"
echo ""
echo "📊 Access Bull Board Dashboard: http://localhost:3000/queues"
echo "📈 Access Metrics API: http://localhost:3000/api/v1/metrics"
