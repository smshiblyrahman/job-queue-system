// src/workers/report.worker.ts
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Processor(QUEUE_NAMES.REPORT, { concurrency: 2 })
export class ReportWorker extends WorkerHost {
  private readonly logger = new Logger(ReportWorker.name);

  async process(job: Job): Promise<{ filePath: string; rowCount: number }> {
    const { reportType, format, startDate, endDate, requestedBy } = job.data;
    this.logger.log(`Generating ${format} report for ${requestedBy}`);

    // Stage 1: Fetch data
    await job.updateProgress(0);
    const data = await this.fetchReportData(reportType, startDate, endDate);
    await job.updateProgress(30);

    // Stage 2: Transform
    const transformed = await this.transformData(data, reportType);
    await job.updateProgress(60);

    // Stage 3: Render file
    const filePath = await this.renderFile(transformed, format, requestedBy);
    await job.updateProgress(100);

    return { filePath, rowCount: data.length };
  }

  private async fetchReportData(type: string, from?: string, to?: string) {
    await new Promise((r) => setTimeout(r, 800)); // Simulate DB query
    return Array.from({ length: 150 }, (_, i) => ({ id: i, type, date: from }));
  }

  private async transformData(data: unknown[], reportType: string) {
    await new Promise((r) => setTimeout(r, 300));
    return data;
  }

  private async renderFile(
    data: unknown[],
    format: string,
    owner: string,
  ): Promise<string> {
    await new Promise((r) => setTimeout(r, 500));
    return `/tmp/reports/${owner}-${format}-${Date.now()}.${format}`;
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job, result: { filePath: string }) {
    this.logger.log(`Report job ${job.id} done → ${result.filePath}`);
  }
}
