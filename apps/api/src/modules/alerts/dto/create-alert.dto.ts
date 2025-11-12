import { IsBoolean, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAlertDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  type!: string; // e.g., BUDGET_OVER, DEPOSIT_MATURITY, REBALANCE_DRIFT

  @ApiProperty({ type: Object })
  @IsObject()
  params!: Record<string, any>;

  @ApiProperty({ required: false, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean = true;
}

