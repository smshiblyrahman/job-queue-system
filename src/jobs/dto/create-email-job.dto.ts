// src/jobs/dto/create-email-job.dto.ts
import { IsEmail, IsString, IsOptional, IsObject } from 'class-validator';

export class CreateEmailJobDto {
  @IsEmail()
  to: string;

  @IsString()
  subject: string;

  @IsString()
  templateName: string;

  @IsObject()
  @IsOptional()
  templateData?: Record<string, unknown>;

  @IsString()
  @IsOptional()
  priority?: 'low' | 'normal' | 'high';
}
