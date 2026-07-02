import { ApiProperty } from '@nestjs/swagger';
import { EventStatus } from '../../../domain/events/event-status';
import { Event } from '../../../domain/events/event.entity';
import { TimeSlot } from '../../../domain/events/time-slot.entity';
import { Role } from '../../../domain/users/role';
import { SlotAvailability } from '../../../application/events/get-event-details.usecase';

export class EventResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;

  @ApiProperty()
  description: string;

  @ApiProperty()
  venueId: string;

  @ApiProperty()
  organizerId: string;

  @ApiProperty({ type: String, format: 'date-time' })
  startsAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  endsAt: Date;

  @ApiProperty({ enum: EventStatus })
  status: EventStatus;

  @ApiProperty({ enum: Role, description: 'Rôle minimum requis pour réserver.' })
  minRole: Role;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;
}

export class TimeSlotResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  eventId: string;

  @ApiProperty({ type: String, format: 'date-time' })
  startsAt: Date;

  @ApiProperty({ type: String, format: 'date-time' })
  endsAt: Date;

  @ApiProperty()
  capacity: number;
}

export class SlotAvailabilityDto extends TimeSlotResponseDto {
  @ApiProperty({ description: 'Places déjà réservées (réservations actives).' })
  reserved: number;

  @ApiProperty({ description: 'Places restantes.' })
  remaining: number;
}

export class EventDetailsResponseDto {
  @ApiProperty({ type: EventResponseDto })
  event: EventResponseDto;

  @ApiProperty({ type: [SlotAvailabilityDto] })
  slots: SlotAvailabilityDto[];
}

export function toEventResponse(event: Event): EventResponseDto {
  return {
    id: event.id,
    title: event.title,
    description: event.description,
    venueId: event.venueId,
    organizerId: event.organizerId,
    startsAt: event.startsAt,
    endsAt: event.endsAt,
    status: event.status,
    minRole: event.minRole,
    createdAt: event.createdAt,
  };
}

export function toTimeSlotResponse(slot: TimeSlot): TimeSlotResponseDto {
  return {
    id: slot.id,
    eventId: slot.eventId,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    capacity: slot.capacity,
  };
}

export function toSlotAvailability(item: SlotAvailability): SlotAvailabilityDto {
  return {
    ...toTimeSlotResponse(item.slot),
    reserved: item.reserved,
    remaining: item.remaining,
  };
}
