import { Type } from 'class-transformer';
import { ValidateNested, IsArray } from 'class-validator';
import { CreateTransactionDto } from './create-transaction.dto';
import { ApiProperty } from '@nestjs/swagger';

export class BatchImportDto {
  @ApiProperty({ type: [CreateTransactionDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateTransactionDto)
  rows!: CreateTransactionDto[];
}

