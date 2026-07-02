import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateTimeSlotDto {
  @ApiProperty({ type: String, format: 'date-time', example: '2026-09-12T18:00:00.000Z' })
  @IsDateString()
  startsAt: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-09-12T19:30:00.000Z' })
  @IsDateString()
  endsAt: string;

  @ApiProperty({ example: 20, minimum: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  capacity: number;
}
