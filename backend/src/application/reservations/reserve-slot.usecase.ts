import {
  DuplicateReservationError,
  EventNotPublishedError,
  ForbiddenAccessError,
  NotFoundError,
  OverlappingReservationError,
  ReservationLimitReachedError,
  SlotFullError,
} from '../../domain/errors/domain-error';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { rangesOverlap } from '../../domain/shared/time-range';
import { hasAtLeastRole } from '../../domain/users/role';
import { UnitOfWork } from '../ports/unit-of-work';

export const MAX_ACTIVE_RESERVATIONS = 3;

export interface ReserveSlotInput {
  userId: string;
  slotId: string;
}

// Toutes les vérifications ET la création sont exécutées dans une même transaction
// (UnitOfWork) : la relecture de la capacité et l'insertion sont atomiques, ce qui
// évite qu'un créneau soit sur-réservé en cas d'accès concurrents.
export class ReserveSlotUseCase {
  constructor(private readonly uow: UnitOfWork) {}

  async execute(input: ReserveSlotInput): Promise<Reservation> {
    return this.uow.execute(async (ctx) => {
      const user = await ctx.users.findById(input.userId);
      if (!user) {
        throw new NotFoundError('Utilisateur', input.userId);
      }

      const slot = await ctx.slots.findById(input.slotId);
      if (!slot) {
        throw new NotFoundError('Créneau', input.slotId);
      }

      const event = await ctx.events.findById(slot.eventId);
      if (!event) {
        throw new NotFoundError('Événement', slot.eventId);
      }

      // On ne réserve que des événements publiés.
      if (!event.isPublished()) {
        throw new EventNotPublishedError();
      }

      // Rôle minimum exigé par l'événement.
      if (!hasAtLeastRole(user.role, event.minRole)) {
        throw new ForbiddenAccessError(
          "Votre rôle ne permet pas de réserver cet événement.",
        );
      }

      // Pas deux réservations actives sur le même créneau.
      const duplicate = await ctx.reservations.findActiveByUserAndSlot(
        input.userId,
        input.slotId,
      );
      if (duplicate) {
        throw new DuplicateReservationError();
      }

      // Maximum de réservations actives simultanées.
      const active = await ctx.reservations.findActiveByUser(input.userId);
      if (active.length >= MAX_ACTIVE_RESERVATIONS) {
        throw new ReservationLimitReachedError(MAX_ACTIVE_RESERVATIONS);
      }

      // Pas de chevauchement horaire avec une autre réservation active.
      const activeSlotIds = active.map((r) => r.slotId);
      const activeSlots = await ctx.slots.findByIds(activeSlotIds);
      const overlaps = activeSlots.some((other) =>
        rangesOverlap(slot.startsAt, slot.endsAt, other.startsAt, other.endsAt),
      );
      if (overlaps) {
        throw new OverlappingReservationError();
      }

      // Capacité du créneau (relue dans la transaction).
      const reserved = await ctx.reservations.countActiveBySlot(input.slotId);
      if (reserved >= slot.capacity) {
        throw new SlotFullError();
      }

      return ctx.reservations.create({
        userId: input.userId,
        slotId: input.slotId,
      });
    });
  }
}
