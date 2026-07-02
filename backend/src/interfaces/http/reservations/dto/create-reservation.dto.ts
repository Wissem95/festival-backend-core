import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class CreateReservationDto {
  @ApiProperty({ description: 'Identifiant du créneau à réserver.' })
  @IsString()
  @IsNotEmpty()
  slotId: string;
}
