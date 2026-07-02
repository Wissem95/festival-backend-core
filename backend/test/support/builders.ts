import { EventStatus } from '../../src/domain/events/event-status';
import { Event } from '../../src/domain/events/event.entity';
import { TimeSlot } from '../../src/domain/events/time-slot.entity';
import { ReservationStatus } from '../../src/domain/reservations/reservation-status';
import { Reservation } from '../../src/domain/reservations/reservation.entity';
import { Role } from '../../src/domain/users/role';
import { User } from '../../src/domain/users/user.entity';

export function makeUser(overrides: Partial<ConstructorParameters<typeof User>[0]> = {}): User {
  return new User({
    id: 'user-1',
    email: 'visitor@festival.local',
    passwordHash: 'hashed:Password123!',
    firstName: 'Victor',
    lastName: 'Lefèvre',
    role: Role.VISITOR,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  });
}

export function makeEvent(overrides: Partial<ConstructorParameters<typeof Event>[0]> = {}): Event {
  return new Event({
    id: 'event-1',
    title: 'Regards sur la ville',
    description: 'Exposition photo.',
    venueId: 'venue-1',
    organizerId: 'organizer-1',
    startsAt: new Date('2026-09-12T10:00:00.000Z'),
    endsAt: new Date('2026-09-12T20:00:00.000Z'),
    status: EventStatus.PUBLISHED,
    minRole: Role.VISITOR,
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  });
}

export function makeSlot(overrides: Partial<ConstructorParameters<typeof TimeSlot>[0]> = {}): TimeSlot {
  return new TimeSlot({
    id: 'slot-1',
    eventId: 'event-1',
    startsAt: new Date('2026-09-12T10:00:00.000Z'),
    endsAt: new Date('2026-09-12T11:30:00.000Z'),
    capacity: 10,
    ...overrides,
  });
}

export function makeReservation(
  overrides: Partial<ConstructorParameters<typeof Reservation>[0]> = {},
): Reservation {
  return new Reservation({
    id: 'reservation-1',
    userId: 'user-1',
    slotId: 'slot-1',
    status: ReservationStatus.CONFIRMED,
    createdAt: new Date('2026-02-01T00:00:00.000Z'),
    cancelledAt: null,
    checkedInAt: null,
    ...overrides,
  });
}
