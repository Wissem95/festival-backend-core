import { Event } from '../../domain/events/event.entity';
import { TimeSlot } from '../../domain/events/time-slot.entity';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { EventRepository } from '../ports/event-repository';
import { ReservationRepository } from '../ports/reservation-repository';
import { TimeSlotRepository } from '../ports/time-slot-repository';

export interface ReservationView {
  reservation: Reservation;
  slot: TimeSlot | null;
  event: Event | null;
}

export class ListMyReservationsUseCase {
  constructor(
    private readonly reservations: ReservationRepository,
    private readonly slots: TimeSlotRepository,
    private readonly events: EventRepository,
  ) {}

  async execute(userId: string): Promise<ReservationView[]> {
    const reservations = await this.reservations.findByUser(userId);
    const views: ReservationView[] = [];
    for (const reservation of reservations) {
      const slot = await this.slots.findById(reservation.slotId);
      const event = slot ? await this.events.findById(slot.eventId) : null;
      views.push({ reservation, slot, event });
    }
    return views;
  }
}
