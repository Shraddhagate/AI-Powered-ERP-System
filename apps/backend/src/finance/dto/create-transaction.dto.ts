import { IsString, IsEnum, IsNumber, IsPositive, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TransactionType } from '@prisma/client';

export class CreateTransactionDto {
  @ApiProperty({ example: 'TXN-001' })
  @IsString()
  reference: string;

  @ApiProperty({ enum: TransactionType })
  @IsEnum(TransactionType)
  type: TransactionType;

  @ApiProperty({ example: 5000.00 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  amount: number;

  @ApiProperty({ example: 'Monthly SaaS subscription revenue' })
  @IsString()
  description: string;

  @ApiProperty({ example: '2024-01-15' })
  @IsDateString()
  date: string;
}
