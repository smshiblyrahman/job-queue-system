// src/workers/workers.module.ts
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { EmailWorker } from './email.worker';
import { ReportWorker } from './report.worker';
import { ExportWorker } from './export.worker';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.EMAIL },
      { name: QUEUE_NAMES.REPORT },
      { name: QUEUE_NAMES.EXPORT },
    ),
  ],
  providers: [EmailWorker, ReportWorker, ExportWorker],
})
export class WorkersModule {}
