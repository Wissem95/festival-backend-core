import { ForbiddenAccessError, NotFoundError } from '../../domain/errors/domain-error';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { Role } from '../../domain/users/role';
import { UnitOfWork } from '../ports/unit-of-work';
import { AuthenticatedActor } from '../auth/authenticated-actor';

export interface CheckInReservationInput {
  reservationId: string;
  requester: AuthenticatedActor;
}

// Peuvent valider (check-in) : le STAFF, un ADMIN, ou l'ORGANIZER propriétaire de
// l'événement concerné. Lecture + écriture dans une même transaction pour éviter tout
// conflit avec une annulation concurrente.
export class CheckInReservationUseCase {
  constructor(private readonly uow: UnitOfWork) {}

  async execute(input: CheckInReservationInput): Promise<Reservation> {
    return this.uow.execute(async (ctx) => {
      const reservation = await ctx.reservations.findById(input.reservationId);
      if (!reservation) {
        throw new NotFoundError('Réservation', input.reservationId);
      }

      const slot = await ctx.slots.findById(reservation.slotId);
      const event = slot ? await ctx.events.findById(slot.eventId) : null;

      if (!this.canCheckIn(input.requester, event?.organizerId)) {
        throw new ForbiddenAccessError("Vous n'êtes pas autorisé à valider cette réservation.");
      }

      // La transition checkIn() refuse une réservation annulée.
      const checkedIn = reservation.checkIn(new Date());
      return ctx.reservations.update(checkedIn);
    });
  }

  private canCheckIn(requester: AuthenticatedActor, organizerId?: string): boolean {
    if (requester.role === Role.ADMIN || requester.role === Role.STAFF) {
      return true;
    }
    if (requester.role === Role.ORGANIZER && organizerId === requester.userId) {
      return true;
    }
    return false;
  }
}
