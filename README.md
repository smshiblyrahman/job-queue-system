# Job Queue & Background Worker System

A production-ready task scheduling platform using NestJS + BullMQ (Redis-backed) for reliable, distributed, and observable background task processing.

## 🚀 Features

- **Email Queue Worker** - Schedule transactional emails with retry logic and failure tracking
- **Report Generation Worker** - Async PDF/CSV report generation with progress tracking
- **Data Export Worker** - Bulk data export with chunked processing and dead-letter handling
- **Queue Dashboard** - Bull Board UI for real-time queue monitoring
- **REST API** - Enqueue jobs via HTTP with job status polling
- **Retry & DLQ System** - Exponential back-off, max retries, dead-letter queue

## 📋 Prerequisites

- Node.js 18+
- Docker Desktop (for Redis)
- NestJS CLI (optional)

## 🛠️ Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Start Redis

```bash
docker-compose up -d
```

Verify Redis is running:

```bash
docker ps
```

### 3. Configure Environment

The `.env` file is already configured with default values:

```env
NODE_ENV=development
PORT=3000
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
QUEUE_DEFAULT_ATTEMPTS=3
QUEUE_BACKOFF_DELAY=5000
```

## 🏃 Running the Application

### Development Mode

```bash
npm run start:dev
```

The application will start on `http://localhost:3000`

### Production Mode

```bash
npm run build
npm run start:prod
```

## 📡 API Endpoints

### Enqueue Jobs

#### Email Job
```bash
POST /api/v1/jobs/email
Content-Type: application/json

{
  "to": "user@example.com",
  "subject": "Welcome!",
  "templateName": "welcome",
  "templateData": { "name": "Alice" },
  "priority": "high"
}
```

Response:
```json
{
  "jobId": "uuid-here",
  "queue": "email-queue",
  "status": "queued"
}
```

#### Report Job
```bash
POST /api/v1/jobs/report
Content-Type: application/json

{
  "reportType": "sales",
  "format": "csv",
  "startDate": "2025-01-01",
  "endDate": "2025-03-31",
  "requestedBy": "admin"
}
```

#### Export Job
```bash
POST /api/v1/jobs/export
Content-Type: application/json

{
  "entity": "orders",
  "filters": "{\"status\":\"completed\"}",
  "chunkSize": 500,
  "callbackUrl": "https://example.com/webhook"
}
```

### Check Job Status

```bash
GET /api/v1/jobs/:queue/:jobId/status
```

Example:
```bash
GET /api/v1/jobs/email-queue/abc-123-def/status
```

Response:
```json
{
  "jobId": "abc-123-def",
  "state": "completed",
  "progress": 100,
  "attempts": 1,
  "failedReason": null,
  "data": { ... },
  "timestamp": 1234567890
}
```

### Queue Metrics

```bash
GET /api/v1/metrics
```

Response:
```json
{
  "queues": {
    "email-queue": {
      "waiting": 5,
      "active": 2,
      "completed": 100,
      "failed": 3,
      "delayed": 0,
      "paused": 0
    },
    ...
  },
  "summary": {
    "totalWaiting": 10,
    "totalActive": 5,
    "totalFailed": 8,
    "deadLetterJobs": 2
  },
  "timestamp": "2025-02-10T12:00:00.000Z"
}
```

## 🖥️ Queue Dashboard

Access the Bull Board UI for real-time queue monitoring:

```
http://localhost:3000/queues
```

Features:
- View waiting, active, completed, failed, and delayed jobs
- Inspect job data and logs
- Retry failed jobs manually
- Clean up old jobs
- Pause/resume queues

## 🏗️ Project Structure

```
src/
├── app.module.ts              # Main application module
├── main.ts                    # Application bootstrap
├── config/
│   └── redis.config.ts        # Redis configuration
├── jobs/
│   ├── jobs.module.ts         # Jobs module
│   ├── jobs.controller.ts     # REST API endpoints
│   ├── jobs.service.ts        # Job enqueue logic
│   ├── dto/                   # Data transfer objects
│   └── constants/             # Queue names
├── workers/
│   ├── workers.module.ts      # Workers module
│   ├── email.worker.ts        # Email processor
│   ├── report.worker.ts       # Report processor
│   └── export.worker.ts       # Export processor
├── dead-letter/
│   ├── dead-letter.module.ts  # DLQ module
│   └── dead-letter.processor.ts # Failed job handler
└── monitoring/
    ├── monitoring.module.ts   # Monitoring module
    ├── metrics.service.ts     # Metrics collection
    └── metrics.controller.ts  # Metrics API
```

## 🔄 Retry Logic & Dead-Letter Queue

### Retry Configuration

Jobs automatically retry on failure with exponential backoff:

- **Email Jobs**: 5 attempts, 2s initial delay, exponential backoff
- **Report Jobs**: 2 attempts, 10s fixed delay
- **Export Jobs**: 3 attempts, 5s initial delay, exponential backoff

### Dead-Letter Queue

When jobs exhaust all retry attempts, they're automatically moved to the dead-letter queue for:
- Manual inspection
- Alerting (integrate with Slack/PagerDuty)
- Manual replay/requeue

## 🧪 Testing

### Run Unit Tests

```bash
npm run test
```

### Run E2E Tests

```bash
npm run test:e2e
```

### Test Coverage

```bash
npm run test:cov
```

## 📊 Worker Concurrency

- **Email Worker**: 5 concurrent jobs
- **Report Worker**: 2 concurrent jobs
- **Export Worker**: 1 concurrent job (sequential processing)

Adjust concurrency in worker files based on your requirements.

## 🔐 Production Checklist

### Security
- [ ] Set `REDIS_PASSWORD` in production
- [ ] Enable TLS for Redis connection
- [ ] Add authentication to `/queues` dashboard
- [ ] Implement API key authentication for job endpoints

### Reliability
- [ ] Enable Redis persistence (AOF + RDB)
- [ ] Set up health checks
- [ ] Configure graceful shutdown
- [ ] Implement job deduplication

### Observability
- [ ] Add structured logging (Winston/Pino)
- [ ] Export Prometheus metrics
- [ ] Set up distributed tracing
- [ ] Configure dead-letter alerts

### Scaling
- [ ] Run multiple worker instances
- [ ] Consider Redis Cluster for high throughput
- [ ] Partition queues by priority
- [ ] Monitor queue depths and set alerts

## 📝 Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment | `development` |
| `PORT` | Application port | `3000` |
| `REDIS_HOST` | Redis host | `localhost` |
| `REDIS_PORT` | Redis port | `6379` |
| `REDIS_PASSWORD` | Redis password | (empty) |
| `QUEUE_DEFAULT_ATTEMPTS` | Default retry attempts | `3` |
| `QUEUE_BACKOFF_DELAY` | Initial backoff delay (ms) | `5000` |

## 🐛 Troubleshooting

### Redis Connection Issues

```bash
# Check if Redis is running
docker ps

# View Redis logs
docker logs job-queue-redis

# Test Redis connection
docker exec -it job-queue-redis redis-cli ping
```

### Queue Not Processing

1. Check worker logs for errors
2. Verify Redis connection
3. Check queue status in Bull Board
4. Ensure workers module is imported in app.module.ts

### Jobs Stuck in Queue

1. Check if queue is paused
2. Verify worker concurrency settings
3. Check for blocking operations in workers
4. Review job timeout settings

## 📚 Documentation

- [NestJS Documentation](https://docs.nestjs.com)
- [BullMQ Documentation](https://docs.bullmq.io)
- [Bull Board](https://github.com/felixmosh/bull-board)
- [Redis Documentation](https://redis.io/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests
5. Submit a pull request

## 📄 License

MIT

## 🙏 Acknowledgments

Built with:
- [NestJS](https://nestjs.com) - Progressive Node.js framework
- [BullMQ](https://bullmq.io) - Premium queue library for Node.js
- [Redis](https://redis.io) - In-memory data structure store
- [Bull Board](https://github.com/felixmosh/bull-board) - Queue monitoring UI

---

**Happy Queueing! 🎯**
