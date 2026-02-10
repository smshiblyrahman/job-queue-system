// src/jobs/dto/create-export-job.dto.ts
import { IsString, IsEnum, IsOptional, IsNumber } from 'class-validator';

export enum ExportEntity {
  ORDERS = 'orders',
  PRODUCTS = 'products',
  CUSTOMERS = 'customers',
}

export class CreateExportJobDto {
  @IsEnum(ExportEntity)
  entity: ExportEntity;

  @IsString()
  @IsOptional()
  filters?: string; // JSON-encoded filter string

  @IsNumber()
  @IsOptional()
  chunkSize?: number; // default 500

  @IsString()
  @IsOptional()
  callbackUrl?: string; // Webhook on completion
}
