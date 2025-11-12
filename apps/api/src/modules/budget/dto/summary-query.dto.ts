import { IsOptional, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class SummaryQueryDto {
  @ApiPropertyOptional({ example: '2025-11' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}$/)
  month?: string; // YYYY-MM
}

