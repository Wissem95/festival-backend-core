import { ReserveSlotUseCase } from '../../src/application/reservations/reserve-slot.usecase';
import {
  DuplicateReservationError,
  EventNotPublishedError,
  ForbiddenAccessError,
  OverlappingReservationError,
  ReservationLimitReachedError,
  SlotFullError,
} from '../../src/domain/errors/domain-error';
import { EventStatus } from '../../src/domain/events/event-status';
import { ReservationStatus } from '../../src/domain/reservations/reservation-status';
import { Role } from '../../src/domain/users/role';
import { makeEvent, makeReservation, makeSlot, makeUser } from '../support/builders';
import {
  ImmediateUnitOfWork,
  InMemoryEventRepository,
  InMemoryReservationRepository,
  InMemoryTimeSlotRepository,
  InMemoryUserRepository,
  InMemoryVenueRepository,
} from '../support/in-memory-repositories';
import { Event } from '../../src/domain/events/event.entity';
import { TimeSlot } from '../../src/domain/events/time-slot.entity';
import { Reservation } from '../../src/domain/reservations/reservation.entity';
import { User } from '../../src/domain/users/user.entity';

function setup(world: {
  users: User[];
  events: Event[];
  slots: TimeSlot[];
  reservations?: Reservation[];
}) {
  const users = new InMemoryUserRepository(world.users);
  const events = new InMemoryEventRepository(world.events);
  const slots = new InMemoryTimeSlotRepository(world.slots);
  const reservations = new InMemoryReservationRepository(world.reservations ?? []);
  const uow = new ImmediateUnitOfWork({
    users,
    events,
    venues: new InMemoryVenueRepository(),
    slots,
    reservations,
  });
  return { users, events, slots, reservations, useCase: new ReserveSlotUseCase(uow) };
}

const user = makeUser({ id: 'user-1', role: Role.VISITOR });
const publishedEvent = makeEvent({ id: 'event-1', status: EventStatus.PUBLISHED });
const target = makeSlot({
  id: 'slot-target',
  eventId: 'event-1',
  startsAt: new Date('2026-09-12T10:00:00.000Z'),
  endsAt: new Date('2026-09-12T11:30:00.000Z'),
  capacity: 2,
});

describe('ReserveSlotUseCase', () => {
  it('réserve un créneau disponible', async () => {
    const { useCase, reservations } = setup({
      users: [user],
      events: [publishedEvent],
      slots: [target],
    });

    const reservation = await useCase.execute({ userId: 'user-1', slotId: 'slot-target' });

    expect(reservation.status).toBe(ReservationStatus.CONFIRMED);
    expect(reservation.slotId).toBe('slot-target');
    expect(await reservations.countActiveBySlot('slot-target')).toBe(1);
  });

  it('refuse un créneau complet', async () => {
    const full = makeSlot({ id: 'slot-target', eventId: 'event-1', capacity: 2 });
    const { useCase } = setup({
      users: [user, makeUser({ id: 'u2' }), makeUser({ id: 'u3' })],
      events: [publishedEvent],
      slots: [full],
      reservations: [
        makeReservation({ id: 'r1', userId: 'u2', slotId: 'slot-target' }),
        makeReservation({ id: 'r2', userId: 'u3', slotId: 'slot-target' }),
      ],
    });

    await expect(
      useCase.execute({ userId: 'user-1', slotId: 'slot-target' }),
    ).rejects.toBeInstanceOf(SlotFullError);
  });

  it('refuse une double réservation du même créneau', async () => {
    const { useCase } = setup({
      users: [user],
      events: [publishedEvent],
      slots: [target],
      reservations: [makeReservation({ id: 'r1', userId: 'user-1', slotId: 'slot-target' })],
    });

    await expect(
      useCase.execute({ userId: 'user-1', slotId: 'slot-target' }),
    ).rejects.toBeInstanceOf(DuplicateReservationError);
  });

  it('refuse au-delà de 3 réservations actives', async () => {
    const otherSlots = [
      makeSlot({ id: 's-a', startsAt: new Date('2026-09-12T06:00:00.000Z'), endsAt: new Date('2026-09-12T07:00:00.000Z') }),
      makeSlot({ id: 's-b', startsAt: new Date('2026-09-12T12:00:00.000Z'), endsAt: new Date('2026-09-12T13:00:00.000Z') }),
      makeSlot({ id: 's-c', startsAt: new Date('2026-09-12T14:00:00.000Z'), endsAt: new Date('2026-09-12T15:00:00.000Z') }),
    ];
    const { useCase } = setup({
      users: [user],
      events: [publishedEvent],
      slots: [target, ...otherSlots],
      reservations: [
        makeReservation({ id: 'r1', userId: 'user-1', slotId: 's-a' }),
        makeReservation({ id: 'r2', userId: 'user-1', slotId: 's-b' }),
        makeReservation({ id: 'r3', userId: 'user-1', slotId: 's-c' }),
      ],
    });

    await expect(
      useCase.execute({ userId: 'user-1', slotId: 'slot-target' }),
    ).rejects.toBeInstanceOf(ReservationLimitReachedError);
  });

  it('refuse un chevauchement horaire', async () => {
    const overlapping = makeSlot({
      id: 's-overlap',
      startsAt: new Date('2026-09-12T11:00:00.000Z'),
      endsAt: new Date('2026-09-12T12:00:00.000Z'),
    });
    const { useCase } = setup({
      users: [user],
      events: [publishedEvent],
      slots: [target, overlapping],
      reservations: [makeReservation({ id: 'r1', userId: 'user-1', slotId: 's-overlap' })],
    });

    await expect(
      useCase.execute({ userId: 'user-1', slotId: 'slot-target' }),
    ).rejects.toBeInstanceOf(OverlappingReservationError);
  });

  it('refuse un événement non publié', async () => {
    const draft = makeEvent({ id: 'event-1', status: EventStatus.DRAFT });
    const { useCase } = setup({ users: [user], events: [draft], slots: [target] });

    await expect(
      useCase.execute({ userId: 'user-1', slotId: 'slot-target' }),
    ).rejects.toBeInstanceOf(EventNotPublishedError);
  });

  it('refuse un rôle insuffisant (minRole de l\'événement)', async () => {
    const proEvent = makeEvent({ id: 'event-1', status: EventStatus.PUBLISHED, minRole: Role.ORGANIZER });
    const { useCase } = setup({ users: [user], events: [proEvent], slots: [target] });

    await expect(
      useCase.execute({ userId: 'user-1', slotId: 'slot-target' }),
    ).rejects.toBeInstanceOf(ForbiddenAccessError);
  });
});
