// src/dead-letter/dead-letter.module.ts
import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { DeadLetterProcessor } from './dead-letter.processor';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Module({
  imports: [
    BullModule.registerQueue(
      { name: QUEUE_NAMES.EMAIL },
      { name: QUEUE_NAMES.REPORT },
      { name: QUEUE_NAMES.EXPORT },
      { name: QUEUE_NAMES.DEAD_LETTER },
    ),
  ],
  providers: [DeadLetterProcessor],
  exports: [DeadLetterProcessor],
})
export class DeadLetterModule {}
