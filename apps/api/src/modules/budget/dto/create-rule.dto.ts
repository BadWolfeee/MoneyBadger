import { IsInt, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateRuleDto {
  @ApiProperty()
  @IsString()
  pattern!: string;

  @ApiProperty()
  @IsString()
  categoryId!: string;

  @ApiProperty({ required: false, default: 0 })
  @IsOptional()
  @IsInt()
  priority?: number = 0;
}

