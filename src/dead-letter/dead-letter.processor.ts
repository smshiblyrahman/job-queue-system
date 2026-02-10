// src/dead-letter/dead-letter.processor.ts
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, QueueEvents } from 'bullmq';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Injectable()
export class DeadLetterProcessor implements OnModuleInit {
  private readonly logger = new Logger(DeadLetterProcessor.name);
  private queueEvents: Map<string, QueueEvents> = new Map();

  constructor(
    @InjectQueue(QUEUE_NAMES.EMAIL) private emailQueue: Queue,
    @InjectQueue(QUEUE_NAMES.REPORT) private reportQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EXPORT) private exportQueue: Queue,
    @InjectQueue(QUEUE_NAMES.DEAD_LETTER) private dlqQueue: Queue,
    private eventEmitter: EventEmitter2,
  ) {}

  onModuleInit() {
    const queues = [
      { queue: this.emailQueue, name: QUEUE_NAMES.EMAIL },
      { queue: this.reportQueue, name: QUEUE_NAMES.REPORT },
      { queue: this.exportQueue, name: QUEUE_NAMES.EXPORT },
    ];

    for (const { queue, name } of queues) {
      const events = new QueueEvents(name, {
        connection: (queue as any).opts.connection,
      });

      events.on('failed', async ({ jobId, failedReason, prev }) => {
        const job = await queue.getJob(jobId);
        if (!job) return;

        // Only send to DLQ if all attempts exhausted
        const attemptsExhausted = job.attemptsMade >= (job.opts.attempts ?? 1);
        if (attemptsExhausted) {
          this.logger.warn(`Job ${jobId} from ${name} exhausted retries → DLQ`);
          await this.sendToDeadLetter(job, name, failedReason);
        }
      });

      this.queueEvents.set(name, events);
    }
  }

  private async sendToDeadLetter(job: any, originalQueue: string, reason: string) {
    await this.dlqQueue.add(
      'dead-letter-job',
      {
        originalJobId: job.id,
        originalQueue,
        originalData: job.data,
        failedReason: reason,
        attemptsMade: job.attemptsMade,
        failedAt: new Date().toISOString(),
      },
      {
        removeOnComplete: false,
        removeOnFail: false,
      },
    );

    // Fire application event for alerting
    this.eventEmitter.emit('job.dead-lettered', {
      jobId: job.id,
      queue: originalQueue,
      reason,
    });
  }

  // Manual replay — re-enqueue a dead-letter job
  async replayDeadLetterJob(dlqJobId: string) {
    const dlqJob = await this.dlqQueue.getJob(dlqJobId);
    if (!dlqJob) throw new Error(`DLQ job ${dlqJobId} not found`);

    const { originalQueue, originalData } = dlqJob.data;
    const queueMap: Record<string, Queue> = {
      [QUEUE_NAMES.EMAIL]: this.emailQueue,
      [QUEUE_NAMES.REPORT]: this.reportQueue,
      [QUEUE_NAMES.EXPORT]: this.exportQueue,
    };

    const queue = queueMap[originalQueue];
    if (!queue) throw new Error(`Unknown original queue: ${originalQueue}`);

    const replayed = await queue.add('replayed-job', originalData, {
      attempts: 3,
    });
    await dlqJob.remove(); // Clean up DLQ entry
    this.logger.log(`Replayed DLQ job ${dlqJobId} → new job ${replayed.id}`);
    return { replayedJobId: replayed.id };
  }
}
