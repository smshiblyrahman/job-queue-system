// src/jobs/jobs.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { getQueueToken } from '@nestjs/bullmq';
import { JobsService } from './jobs.service';
import { QUEUE_NAMES } from './constants/queue-names';

describe('JobsService', () => {
  let service: JobsService;
  const mockQueue = {
    add: jest.fn().mockResolvedValue({ id: 'test-job-id' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JobsService,
        { provide: getQueueToken(QUEUE_NAMES.EMAIL), useValue: mockQueue },
        { provide: getQueueToken(QUEUE_NAMES.REPORT), useValue: mockQueue },
        { provide: getQueueToken(QUEUE_NAMES.EXPORT), useValue: mockQueue },
      ],
    }).compile();
    service = module.get<JobsService>(JobsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should enqueue email and return job info', async () => {
    const result = await service.enqueueEmail({
      to: 'test@example.com',
      subject: 'Test',
      templateName: 'welcome',
    });
    expect(result.jobId).toBe('test-job-id');
    expect(result.status).toBe('queued');
    expect(mockQueue.add).toHaveBeenCalledWith(
      'send-email',
      expect.any(Object),
      expect.any(Object),
    );
  });

  it('should enqueue report and return job info', async () => {
    const result = await service.enqueueReport({
      reportType: 'sales' as any,
      format: 'csv' as any,
      requestedBy: 'admin',
    });
    expect(result.jobId).toBe('test-job-id');
    expect(result.status).toBe('queued');
    expect(mockQueue.add).toHaveBeenCalledWith(
      'generate-report',
      expect.any(Object),
      expect.any(Object),
    );
  });

  it('should enqueue export and return job info', async () => {
    const result = await service.enqueueExport({
      entity: 'orders' as any,
    });
    expect(result.jobId).toBe('test-job-id');
    expect(result.status).toBe('queued');
    expect(mockQueue.add).toHaveBeenCalledWith(
      'data-export',
      expect.any(Object),
      expect.any(Object),
    );
  });
});
