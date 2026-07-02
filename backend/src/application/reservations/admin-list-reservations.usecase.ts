import { Event } from '../../domain/events/event.entity';
import { TimeSlot } from '../../domain/events/time-slot.entity';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { User } from '../../domain/users/user.entity';
import { EventRepository } from '../ports/event-repository';
import { ReservationRepository } from '../ports/reservation-repository';
import { TimeSlotRepository } from '../ports/time-slot-repository';
import { UserRepository } from '../ports/user-repository';

export interface AdminReservationView {
  reservation: Reservation;
  user: User | null;
  slot: TimeSlot | null;
  event: Event | null;
}

export class AdminListReservationsUseCase {
  constructor(
    private readonly reservations: ReservationRepository,
    private readonly users: UserRepository,
    private readonly slots: TimeSlotRepository,
    private readonly events: EventRepository,
  ) {}

  async execute(): Promise<AdminReservationView[]> {
    const reservations = await this.reservations.findAll();
    const views: AdminReservationView[] = [];
    for (const reservation of reservations) {
      const user = await this.users.findById(reservation.userId);
      const slot = await this.slots.findById(reservation.slotId);
      const event = slot ? await this.events.findById(slot.eventId) : null;
      views.push({ reservation, user, slot, event });
    }
    return views;
  }
}
