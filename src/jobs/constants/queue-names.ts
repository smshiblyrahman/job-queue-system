// src/jobs/constants/queue-names.ts
export const QUEUE_NAMES = {
  EMAIL: 'email-queue',
  REPORT: 'report-queue',
  EXPORT: 'export-queue',
  DEAD_LETTER: 'dead-letter-queue',
} as const;

export type QueueName = (typeof QUEUE_NAMES)[keyof typeof QUEUE_NAMES];
