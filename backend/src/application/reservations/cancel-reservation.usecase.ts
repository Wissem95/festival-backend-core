import { ForbiddenAccessError, NotFoundError } from '../../domain/errors/domain-error';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { Role } from '../../domain/users/role';
import { UnitOfWork } from '../ports/unit-of-work';
import { AuthenticatedActor } from '../auth/authenticated-actor';

export interface CancelReservationInput {
  reservationId: string;
  requester: AuthenticatedActor;
}

// Lecture puis écriture dans une même transaction : la relecture du statut et
// l'écriture sont atomiques, ce qui empêche d'annuler une réservation validée entre
// temps par un check-in concurrent (règle « pas d'annulation après check-in »).
export class CancelReservationUseCase {
  constructor(private readonly uow: UnitOfWork) {}

  async execute(input: CancelReservationInput): Promise<Reservation> {
    return this.uow.execute(async (ctx) => {
      const reservation = await ctx.reservations.findById(input.reservationId);
      if (!reservation) {
        throw new NotFoundError('Réservation', input.reservationId);
      }

      // Seul le propriétaire de la réservation ou un ADMIN peut l'annuler.
      const isOwner = reservation.userId === input.requester.userId;
      if (!isOwner && input.requester.role !== Role.ADMIN) {
        throw new ForbiddenAccessError('Vous ne pouvez annuler que vos propres réservations.');
      }

      // La transition cancel() refuse l'annulation d'une réservation déjà check-in.
      const cancelled = reservation.cancel(new Date());
      return ctx.reservations.update(cancelled);
    });
  }
}
