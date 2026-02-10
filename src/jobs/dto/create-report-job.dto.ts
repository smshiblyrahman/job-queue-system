// src/jobs/dto/create-report-job.dto.ts
import { IsString, IsEnum, IsOptional, IsDateString } from 'class-validator';

export enum ReportFormat {
  PDF = 'pdf',
  CSV = 'csv',
  XLSX = 'xlsx',
}
export enum ReportType {
  SALES = 'sales',
  USERS = 'users',
  ANALYTICS = 'analytics',
}

export class CreateReportJobDto {
  @IsEnum(ReportType)
  reportType: ReportType;

  @IsEnum(ReportFormat)
  format: ReportFormat;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;

  @IsString()
  requestedBy: string;
}
