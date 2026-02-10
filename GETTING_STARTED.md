# 🚀 Getting Started Guide

## Quick Start (3 Steps)

### Step 1: Start Redis

**Option A: Using Docker (Recommended)**

```bash
# Start Docker Desktop first, then run:
docker-compose up -d

# Verify Redis is running:
docker ps
```

**Option B: Using Local Redis**

If you have Redis installed locally:

```bash
redis-server
```

### Step 2: Start the Application

```bash
# Development mode with hot-reload
npm run start:dev
```

You should see:

```
[Bootstrap] Application running on http://localhost:3000
[Bootstrap] Queue dashboard: http://localhost:3000/queues
[Bootstrap] Metrics: http://localhost:3000/api/v1/metrics
```

### Step 3: Test the API

**Option A: Using the Test Script**

```bash
./test-api.sh
```

**Option B: Manual Testing**

```bash
# Enqueue an email job
curl -X POST http://localhost:3000/api/v1/jobs/email \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "test@example.com",
    "subject": "Hello!",
    "templateName": "welcome",
    "priority": "high"
  }'
```

## 📊 Monitoring

### Bull Board Dashboard

Open in your browser:
```
http://localhost:3000/queues
```

Features:
- Real-time queue monitoring
- Job details and logs
- Retry failed jobs
- Clean up queues

### Metrics API

```bash
curl http://localhost:3000/api/v1/metrics
```

## 🧪 Testing

### Run All Tests

```bash
npm test
```

### Run Specific Test

```bash
npm test -- jobs.service.spec.ts
```

### Test Coverage

```bash
npm run test:cov
```

## 🔍 Debugging

### View Application Logs

```bash
# If running with npm run start:dev
# Logs appear in the terminal
```

### View Redis Logs

```bash
docker logs job-queue-redis
```

### Connect to Redis CLI

```bash
docker exec -it job-queue-redis redis-cli

# Inside Redis CLI:
KEYS *                    # List all keys
LLEN bull:email-queue:wait   # Check queue length
```

### Check Job Status

```bash
# Get job ID from enqueue response, then:
curl http://localhost:3000/api/v1/jobs/email-queue/YOUR_JOB_ID/status
```

## 🛠️ Common Issues

### Issue: "Cannot connect to Redis"

**Solution:**
1. Check if Docker Desktop is running
2. Run `docker ps` to verify Redis container is running
3. Check `.env` file has correct Redis settings

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Change port in .env file:
PORT=3001

# Or kill the process using port 3000:
lsof -ti:3000 | xargs kill
```

### Issue: Jobs not processing

**Solution:**
1. Check worker logs in terminal
2. Verify Redis connection
3. Check Bull Board for queue status
4. Ensure workers are started (they start automatically with the app)

## 📝 API Examples

### Email Job

```bash
curl -X POST http://localhost:3000/api/v1/jobs/email \
  -H 'Content-Type: application/json' \
  -d '{
    "to": "user@example.com",
    "subject": "Welcome!",
    "templateName": "welcome",
    "templateData": { "name": "Alice" },
    "priority": "high"
  }'
```

### Report Job

```bash
curl -X POST http://localhost:3000/api/v1/jobs/report \
  -H 'Content-Type: application/json' \
  -d '{
    "reportType": "sales",
    "format": "csv",
    "startDate": "2025-01-01",
    "endDate": "2025-03-31",
    "requestedBy": "admin"
  }'
```

### Export Job

```bash
curl -X POST http://localhost:3000/api/v1/jobs/export \
  -H 'Content-Type: application/json' \
  -d '{
    "entity": "orders",
    "filters": "{\"status\":\"completed\"}",
    "chunkSize": 500
  }'
```

## 🔄 Development Workflow

### 1. Make Code Changes

Edit files in `src/` directory. Hot-reload is enabled in development mode.

### 2. View Changes

The application automatically restarts when you save files.

### 3. Test Changes

```bash
# Run tests
npm test

# Or test via API
./test-api.sh
```

### 4. Check Code Quality

```bash
# Lint code
npm run lint

# Format code
npm run format
```

## 📦 Production Build

### Build for Production

```bash
npm run build
```

### Run Production Build

```bash
npm run start:prod
```

## 🔐 Security Notes

**Before deploying to production:**

1. Set Redis password in `.env`:
   ```env
   REDIS_PASSWORD=your-secure-password
   ```

2. Add authentication to Bull Board dashboard

3. Implement API authentication for job endpoints

4. Enable Redis TLS in production

## 📚 Next Steps

1. **Customize Workers** - Modify worker logic in `src/workers/`
2. **Add More Job Types** - Create new DTOs and workers
3. **Configure Alerts** - Set up Slack/email notifications in dead-letter processor
4. **Scale Workers** - Adjust concurrency settings for your workload
5. **Monitor Performance** - Set up Prometheus metrics export

## 🆘 Getting Help

- Check the [README.md](./README.md) for full documentation
- Review [NestJS Documentation](https://docs.nestjs.com)
- Review [BullMQ Documentation](https://docs.bullmq.io)

## ✅ Checklist

Before considering the setup complete, verify:

- [ ] Redis is running (`docker ps`)
- [ ] Application starts successfully (`npm run start:dev`)
- [ ] Can enqueue jobs via API
- [ ] Bull Board dashboard is accessible
- [ ] Workers are processing jobs
- [ ] Metrics API returns data
- [ ] Tests pass (`npm test`)

---

**Happy Coding! 🎉**
