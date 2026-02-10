// src/jobs/jobs.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue, JobsOptions } from 'bullmq';
import { v4 as uuidv4 } from 'uuid';
import { QUEUE_NAMES } from './constants/queue-names';
import { CreateEmailJobDto } from './dto/create-email-job.dto';
import { CreateReportJobDto } from './dto/create-report-job.dto';
import { CreateExportJobDto } from './dto/create-export-job.dto';

@Injectable()
export class JobsService {
  private readonly logger = new Logger(JobsService.name);

  constructor(
    @InjectQueue(QUEUE_NAMES.EMAIL) private emailQueue: Queue,
    @InjectQueue(QUEUE_NAMES.REPORT) private reportQueue: Queue,
    @InjectQueue(QUEUE_NAMES.EXPORT) private exportQueue: Queue,
  ) {}

  async enqueueEmail(dto: CreateEmailJobDto) {
    const jobId = uuidv4();
    const priorityMap = { low: 10, normal: 5, high: 1 };
    const opts: JobsOptions = {
      jobId,
      priority: priorityMap[dto.priority ?? 'normal'],
      attempts: 5,
      backoff: { type: 'exponential', delay: 2000 },
    };
    const job = await this.emailQueue.add('send-email', dto, opts);
    this.logger.log(`Email job enqueued: ${job.id}`);
    return { jobId: job.id, queue: QUEUE_NAMES.EMAIL, status: 'queued' };
  }

  async enqueueReport(dto: CreateReportJobDto) {
    const jobId = uuidv4();
    const job = await this.reportQueue.add('generate-report', dto, {
      jobId,
      attempts: 2,
      backoff: { type: 'fixed', delay: 10000 },
    });
    return { jobId: job.id, queue: QUEUE_NAMES.REPORT, status: 'queued' };
  }

  async enqueueExport(dto: CreateExportJobDto) {
    const jobId = uuidv4();
    const job = await this.exportQueue.add('data-export', dto, {
      jobId,
      attempts: 3,
      backoff: { type: 'exponential', delay: 5000 },
    });
    return { jobId: job.id, queue: QUEUE_NAMES.EXPORT, status: 'queued' };
  }

  async getJobStatus(queueName: string, jobId: string) {
    const queues: Record<string, Queue> = {
      [QUEUE_NAMES.EMAIL]: this.emailQueue,
      [QUEUE_NAMES.REPORT]: this.reportQueue,
      [QUEUE_NAMES.EXPORT]: this.exportQueue,
    };
    const queue = queues[queueName];
    if (!queue) throw new Error(`Unknown queue: ${queueName}`);
    const job = await queue.getJob(jobId);
    if (!job) return { status: 'not_found' };
    const state = await job.getState();
    return {
      jobId: job.id,
      state,
      progress: job.progress,
      attempts: job.attemptsMade,
      failedReason: job.failedReason,
      data: job.data,
      timestamp: job.timestamp,
    };
  }
}
