// src/monitoring/metrics.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

export interface QueueMetrics {
  waiting: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  paused: number;
}

@Injectable()
export class MetricsService {
  private readonly logger = new Logger(MetricsService.name);
  private deadLetterCount = 0;

  constructor(
    @InjectQueue(QUEUE_NAMES.EMAIL) private emailQueue: Queue,
    @InjectQueue(QUEUE_NAMES.REPORT) private reportQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EXPORT) private exportQueue: Queue,
    @InjectQueue(QUEUE_NAMES.DEAD_LETTER) private dlqQueue: Queue,
  ) {}

  async getQueueMetrics(queue: Queue): Promise<QueueMetrics> {
    const [waiting, active, completed, failed, delayed] = await Promise.all([
      queue.getWaitingCount(),
      queue.getActiveCount(),
      queue.getCompletedCount(),
      queue.getFailedCount(),
      queue.getDelayedCount(),
    ]);
    const isPaused = await queue.isPaused();
    const paused = isPaused ? 1 : 0;
    return { waiting, active, completed, failed, delayed, paused };
  }

  async getAllMetrics() {
    const [email, report, exportQ, dlq] = await Promise.all([
      this.getQueueMetrics(this.emailQueue),
      this.getQueueMetrics(this.reportQueue),
      this.getQueueMetrics(this.exportQueue),
      this.getQueueMetrics(this.dlqQueue),
    ]);
    return {
      queues: {
        [QUEUE_NAMES.EMAIL]: email,
        [QUEUE_NAMES.REPORT]: report,
        [QUEUE_NAMES.EXPORT]: exportQ,
        [QUEUE_NAMES.DEAD_LETTER]: dlq,
      },
      summary: {
        totalWaiting: email.waiting + report.waiting + exportQ.waiting,
        totalActive: email.active + report.active + exportQ.active,
        totalFailed: email.failed + report.failed + exportQ.failed,
        deadLetterJobs: this.deadLetterCount,
      },
      timestamp: new Date().toISOString(),
    };
  }

  @OnEvent('job.dead-lettered')
  onDeadLettered(payload: { jobId: string; queue: string; reason: string }) {
    this.deadLetterCount++;
    this.logger.warn(`Dead letter event: ${JSON.stringify(payload)}`);
    // Hook into Slack/PagerDuty/email alerts here
  }
}
