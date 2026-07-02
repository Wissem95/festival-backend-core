import { ApiProperty } from '@nestjs/swagger';
import { ReservationStatus } from '../../../domain/reservations/reservation-status';
import { Reservation } from '../../../domain/reservations/reservation.entity';
import { ReservationView } from '../../../application/reservations/list-my-reservations.usecase';
import { AdminReservationView } from '../../../application/reservations/admin-list-reservations.usecase';
import { TimeSlotResponseDto, toTimeSlotResponse } from './event-response.dto';

export class ReservationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiProperty()
  slotId: string;

  @ApiProperty({ enum: ReservationStatus })
  status: ReservationStatus;

  @ApiProperty({ type: String, format: 'date-time' })
  createdAt: Date;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  cancelledAt: Date | null;

  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  checkedInAt: Date | null;
}

class EventSummaryDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  title: string;
}

export class MyReservationResponseDto extends ReservationResponseDto {
  @ApiProperty({ type: TimeSlotResponseDto, nullable: true })
  slot: TimeSlotResponseDto | null;

  @ApiProperty({ type: EventSummaryDto, nullable: true })
  event: EventSummaryDto | null;
}

class ReservationUserDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  email: string;

  @ApiProperty()
  fullName: string;
}

export class AdminReservationResponseDto extends ReservationResponseDto {
  @ApiProperty({ type: ReservationUserDto, nullable: true })
  user: ReservationUserDto | null;

  @ApiProperty({ type: TimeSlotResponseDto, nullable: true })
  slot: TimeSlotResponseDto | null;

  @ApiProperty({ type: EventSummaryDto, nullable: true })
  event: EventSummaryDto | null;
}

export function toReservationResponse(reservation: Reservation): ReservationResponseDto {
  return {
    id: reservation.id,
    userId: reservation.userId,
    slotId: reservation.slotId,
    status: reservation.status,
    createdAt: reservation.createdAt,
    cancelledAt: reservation.cancelledAt,
    checkedInAt: reservation.checkedInAt,
  };
}

export function toMyReservationResponse(view: ReservationView): MyReservationResponseDto {
  return {
    ...toReservationResponse(view.reservation),
    slot: view.slot ? toTimeSlotResponse(view.slot) : null,
    event: view.event ? { id: view.event.id, title: view.event.title } : null,
  };
}

export function toAdminReservationResponse(
  view: AdminReservationView,
): AdminReservationResponseDto {
  return {
    ...toReservationResponse(view.reservation),
    user: view.user
      ? { id: view.user.id, email: view.user.email, fullName: view.user.fullName }
      : null,
    slot: view.slot ? toTimeSlotResponse(view.slot) : null,
    event: view.event ? { id: view.event.id, title: view.event.title } : null,
  };
}
