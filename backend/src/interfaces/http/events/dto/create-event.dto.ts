import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { EventStatus } from '../../../../domain/events/event-status';
import { Role } from '../../../../domain/users/role';

export class CreateEventDto {
  @ApiProperty({ example: 'Nuit de la photographie argentique' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  title: string;

  @ApiProperty({ example: 'Projection et rencontres autour du tirage argentique.' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ description: 'Identifiant du lieu.' })
  @IsString()
  @IsNotEmpty()
  venueId: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-09-12T18:00:00.000Z' })
  @IsDateString()
  startsAt: string;

  @ApiProperty({ type: String, format: 'date-time', example: '2026-09-12T22:00:00.000Z' })
  @IsDateString()
  endsAt: string;

  @ApiPropertyOptional({ enum: EventStatus, default: EventStatus.DRAFT })
  @IsOptional()
  @IsEnum(EventStatus)
  status?: EventStatus;

  @ApiPropertyOptional({
    enum: Role,
    default: Role.VISITOR,
    description: 'Rôle minimum requis pour réserver cet événement.',
  })
  @IsOptional()
  @IsEnum(Role)
  minRole?: Role;
}
