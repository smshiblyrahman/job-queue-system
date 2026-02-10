// src/monitoring/monitoring.module.ts
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { BullBoardModule } from '@bull-board/nestjs';
import { ExpressAdapter } from '@bull-board/express';
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter';
import { MetricsService } from './metrics.service';
import { MetricsController } from './metrics.controller';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.EMAIL },
      { name: QUEUE_NAMES.REPORT },
      { name: QUEUE_NAMES.EXPORT },
      { name: QUEUE_NAMES.DEAD_LETTER },
    ),
    BullBoardModule.forRoot({
      route: '/queues',
      adapter: ExpressAdapter,
    }),
    BullBoardModule.forFeature(
      { name: QUEUE_NAMES.EMAIL, adapter: BullMQAdapter },
      { name: QUEUE_NAMES.REPORT, adapter: BullMQAdapter },
      { name: QUEUE_NAMES.EXPORT, adapter: BullMQAdapter },
      { name: QUEUE_NAMES.DEAD_LETTER, adapter: BullMQAdapter },
    ),
  ],
  controllers: [MetricsController],
  providers: [MetricsService],
  exports: [MetricsService],
})
export class MonitoringModule {}
