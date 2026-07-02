import { CheckInReservationUseCase } from '../../src/application/reservations/check-in-reservation.usecase';
import { ForbiddenAccessError, ReservationNotActiveError } from '../../src/domain/errors/domain-error';
import { ReservationStatus } from '../../src/domain/reservations/reservation-status';
import { Role } from '../../src/domain/users/role';
import { makeEvent, makeReservation, makeSlot } from '../support/builders';
import {
  ImmediateUnitOfWork,
  InMemoryEventRepository,
  InMemoryReservationRepository,
  InMemoryTimeSlotRepository,
  InMemoryUserRepository,
  InMemoryVenueRepository,
} from '../support/in-memory-repositories';

function setup(reservationStatus = ReservationStatus.CONFIRMED) {
  const uow = new ImmediateUnitOfWork({
    users: new InMemoryUserRepository(),
    events: new InMemoryEventRepository([makeEvent({ id: 'event-1', organizerId: 'organizer-1' })]),
    venues: new InMemoryVenueRepository(),
    slots: new InMemoryTimeSlotRepository([makeSlot({ id: 'slot-1', eventId: 'event-1' })]),
    reservations: new InMemoryReservationRepository([
      makeReservation({ id: 'r1', userId: 'visitor-1', slotId: 'slot-1', status: reservationStatus }),
    ]),
  });
  return { useCase: new CheckInReservationUseCase(uow) };
}

describe('CheckInReservationUseCase', () => {
  it('permet à un STAFF de valider une réservation', async () => {
    const { useCase } = setup();
    const result = await useCase.execute({
      reservationId: 'r1',
      requester: { userId: 'staff-9', role: Role.STAFF },
    });
    expect(result.status).toBe(ReservationStatus.CHECKED_IN);
    expect(result.checkedInAt).toBeInstanceOf(Date);
  });

  it('permet à l\'ORGANIZER propriétaire de valider', async () => {
    const { useCase } = setup();
    const result = await useCase.execute({
      reservationId: 'r1',
      requester: { userId: 'organizer-1', role: Role.ORGANIZER },
    });
    expect(result.status).toBe(ReservationStatus.CHECKED_IN);
  });

  it('refuse un ORGANIZER qui n\'est pas propriétaire de l\'événement', async () => {
    const { useCase } = setup();
    await expect(
      useCase.execute({ reservationId: 'r1', requester: { userId: 'organizer-2', role: Role.ORGANIZER } }),
    ).rejects.toBeInstanceOf(ForbiddenAccessError);
  });

  it('refuse un VISITOR', async () => {
    const { useCase } = setup();
    await expect(
      useCase.execute({ reservationId: 'r1', requester: { userId: 'visitor-1', role: Role.VISITOR } }),
    ).rejects.toBeInstanceOf(ForbiddenAccessError);
  });

  it('refuse le check-in d\'une réservation annulée', async () => {
    const { useCase } = setup(ReservationStatus.CANCELLED);
    await expect(
      useCase.execute({ reservationId: 'r1', requester: { userId: 'staff-9', role: Role.STAFF } }),
    ).rejects.toBeInstanceOf(ReservationNotActiveError);
  });
});
