// src/workers/export.worker.ts
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Processor(QUEUE_NAMES.EXPORT, { concurrency: 1 })
export class ExportWorker extends WorkerHost {
  private readonly logger = new Logger(ExportWorker.name);

  async process(job: Job): Promise<{ exportPath: string; totalRows: number }> {
    const { entity, filters, chunkSize = 500, callbackUrl } = job.data;
    const chunks: unknown[][] = [];
    let offset = 0;
    let totalRows = 0;
    const totalCount = await this.getTotalCount(entity, filters);

    while (offset < totalCount) {
      const chunk = await this.fetchChunk(entity, filters, offset, chunkSize);
      chunks.push(chunk);
      totalRows += chunk.length;
      offset += chunkSize;
      const pct = Math.round((offset / totalCount) * 100);
      await job.updateProgress(Math.min(pct, 99));
      this.logger.debug(`Export progress: ${offset}/${totalCount} rows`);
    }

    const exportPath = await this.writeExportFile(entity, chunks);
    await job.updateProgress(100);

    if (callbackUrl) await this.notifyCallback(callbackUrl, exportPath);
    return { exportPath, totalRows };
  }

  private async getTotalCount(entity: string, filters: string): Promise<number> {
    await new Promise((r) => setTimeout(r, 100));
    return 1500; // Mock total
  }

  private async fetchChunk(
    entity: string,
    filters: string,
    offset: number,
    limit: number,
  ) {
    await new Promise((r) => setTimeout(r, 50));
    return Array.from({ length: Math.min(limit, 1500 - offset) }, (_, i) => ({
      id: offset + i,
      entity,
    }));
  }

  private async writeExportFile(
    entity: string,
    chunks: unknown[][],
  ): Promise<string> {
    const path = `/tmp/exports/${entity}-${Date.now()}.csv`;
    // Write chunks to file system / S3 / GCS
    return path;
  }

  private async notifyCallback(url: string, path: string) {
    this.logger.log(`Notifying callback ${url} — export at ${path}`);
    // await fetch(url, { method: 'POST', body: JSON.stringify({ path }) });
  }
}
