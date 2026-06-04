import { IsString, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CheckInDto {
  @ApiProperty()
  @IsString()
  employeeId: string;

  @ApiProperty({ example: '2024-01-15T09:00:00Z' })
  @IsDateString()
  checkIn: string;
}

export class CheckOutDto {
  @ApiProperty({ example: '2024-01-15T17:00:00Z' })
  @IsDateString()
  checkOut: string;
}
