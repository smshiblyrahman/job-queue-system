// src/jobs/jobs.controller.ts
import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { CreateEmailJobDto } from './dto/create-email-job.dto';
import { CreateReportJobDto } from './dto/create-report-job.dto';
import { CreateExportJobDto } from './dto/create-export-job.dto';

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobsService: JobsService) {}

  @Post('email')
  @HttpCode(HttpStatus.ACCEPTED)
  async enqueueEmail(@Body() dto: CreateEmailJobDto) {
    return this.jobsService.enqueueEmail(dto);
  }

  @Post('report')
  @HttpCode(HttpStatus.ACCEPTED)
  async enqueueReport(@Body() dto: CreateReportJobDto) {
    return this.jobsService.enqueueReport(dto);
  }

  @Post('export')
  @HttpCode(HttpStatus.ACCEPTED)
  async enqueueExport(@Body() dto: CreateExportJobDto) {
    return this.jobsService.enqueueExport(dto);
  }

  @Get(':queue/:jobId/status')
  async getStatus(
    @Param('queue') queue: string,
    @Param('jobId') jobId: string,
  ) {
    return this.jobsService.getJobStatus(queue, jobId);
  }
}
