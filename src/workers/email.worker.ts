// src/workers/email.worker.ts
import { Processor, WorkerHost, OnWorkerEvent } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { QUEUE_NAMES } from '../jobs/constants/queue-names';

@Processor(QUEUE_NAMES.EMAIL, {
  concurrency: 5, // Process 5 emails simultaneously
})
export class EmailWorker extends WorkerHost {
  private readonly logger = new Logger(EmailWorker.name);

  async process(job: Job): Promise<void> {
    this.logger.log(
      `Processing email job ${job.id} - attempt ${job.attemptsMade + 1}`,
    );
    const { to, subject, templateName, templateData } = job.data;

    try {
      await job.updateProgress(10);
      const html = await this.renderTemplate(templateName, templateData ?? {});
      await job.updateProgress(40);
      await this.simulateSendEmail({ to, subject, html });
      await job.updateProgress(100);
      this.logger.log(`Email sent to ${to} — job ${job.id} complete`);
    } catch (err) {
      this.logger.error(`Email job ${job.id} failed: ${err.message}`);
      throw err; // Re-throw so BullMQ triggers retry
    }
  }

  private async renderTemplate(
    name: string,
    data: Record<string, unknown>,
  ): Promise<string> {
    // Replace with Handlebars/EJS/Pug rendering
    return `<html><body>Template: ${name} | Data: ${JSON.stringify(data)}</body></html>`;
  }

  private async simulateSendEmail(params: {
    to: string;
    subject: string;
    html: string;
  }) {
    // Replace with: await transporter.sendMail({ from, ...params })
    await new Promise((r) => setTimeout(r, 200)); // Simulate network latency
    if (Math.random() < 0.05)
      throw new Error('SMTP connection timeout'); // 5% failure rate
  }

  @OnWorkerEvent('completed')
  onCompleted(job: Job) {
    this.logger.log(`Email job ${job.id} completed successfully`);
  }

  @OnWorkerEvent('failed')
  onFailed(job: Job, err: Error) {
    this.logger.warn(
      `Email job ${job.id} failed (attempt ${job.attemptsMade}): ${err.message}`,
    );
  }
}
