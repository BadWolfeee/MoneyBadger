import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAccountDto {
  @ApiProperty({ enum: ['CHECKING', 'SAVINGS', 'TERM_DEPOSIT', 'BROKERAGE_IKE', 'BROKERAGE_IKZE', 'PPK'] })
  @IsString()
  @IsIn(['CHECKING', 'SAVINGS', 'TERM_DEPOSIT', 'BROKERAGE_IKE', 'BROKERAGE_IKZE', 'PPK'])
  type!: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ enum: ['PLN', 'EUR', 'USD'] })
  @IsString()
  @IsIn(['PLN', 'EUR', 'USD'])
  currency!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  institutionId?: string;
}

