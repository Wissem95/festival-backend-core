import { CancelReservationUseCase } from '../../src/application/reservations/cancel-reservation.usecase';
import { AlreadyCheckedInError, ForbiddenAccessError } from '../../src/domain/errors/domain-error';
import { ReservationStatus } from '../../src/domain/reservations/reservation-status';
import { Role } from '../../src/domain/users/role';
import { makeReservation } from '../support/builders';
import {
  ImmediateUnitOfWork,
  InMemoryEventRepository,
  InMemoryReservationRepository,
  InMemoryTimeSlotRepository,
  InMemoryUserRepository,
  InMemoryVenueRepository,
} from '../support/in-memory-repositories';
import { Reservation } from '../../src/domain/reservations/reservation.entity';

function setup(reservations: Reservation[]) {
  const repo = new InMemoryReservationRepository(reservations);
  const uow = new ImmediateUnitOfWork({
    users: new InMemoryUserRepository(),
    events: new InMemoryEventRepository(),
    venues: new InMemoryVenueRepository(),
    slots: new InMemoryTimeSlotRepository(),
    reservations: repo,
  });
  return { repo, useCase: new CancelReservationUseCase(uow) };
}

describe('CancelReservationUseCase', () => {
  it('annule une réservation confirmée', async () => {
    const { repo, useCase } = setup([
      makeReservation({ id: 'r1', userId: 'user-1', status: ReservationStatus.CONFIRMED }),
    ]);

    const result = await useCase.execute({
      reservationId: 'r1',
      requester: { userId: 'user-1', role: Role.VISITOR },
    });

    expect(result.status).toBe(ReservationStatus.CANCELLED);
    expect(result.cancelledAt).toBeInstanceOf(Date);
    expect(await repo.countActiveBySlot('slot-1')).toBe(0);
  });

  it('interdit l\'annulation d\'une réservation déjà check-in', async () => {
    const { useCase } = setup([
      makeReservation({
        id: 'r1',
        userId: 'user-1',
        status: ReservationStatus.CHECKED_IN,
        checkedInAt: new Date('2026-09-12T10:05:00.000Z'),
      }),
    ]);

    await expect(
      useCase.execute({ reservationId: 'r1', requester: { userId: 'user-1', role: Role.VISITOR } }),
    ).rejects.toBeInstanceOf(AlreadyCheckedInError);
  });

  it('interdit l\'annulation de la réservation d\'un autre utilisateur', async () => {
    const { useCase } = setup([
      makeReservation({ id: 'r1', userId: 'user-1', status: ReservationStatus.CONFIRMED }),
    ]);

    await expect(
      useCase.execute({ reservationId: 'r1', requester: { userId: 'other', role: Role.VISITOR } }),
    ).rejects.toBeInstanceOf(ForbiddenAccessError);
  });
});
