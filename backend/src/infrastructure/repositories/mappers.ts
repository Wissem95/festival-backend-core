import {
  Event as PrismaEvent,
  Reservation as PrismaReservation,
  TimeSlot as PrismaTimeSlot,
  User as PrismaUser,
  Venue as PrismaVenue,
} from '@prisma/client';
import { EventStatus } from '../../domain/events/event-status';
import { Event } from '../../domain/events/event.entity';
import { TimeSlot } from '../../domain/events/time-slot.entity';
import { ReservationStatus } from '../../domain/reservations/reservation-status';
import { Reservation } from '../../domain/reservations/reservation.entity';
import { Role } from '../../domain/users/role';
import { User } from '../../domain/users/user.entity';
import { Venue } from '../../domain/venues/venue.entity';

// Traduction ligne Prisma -> entité de domaine. Les champs textuels contraints
// (role, status, minRole) sont recastés dans les enums du domaine.

export function toUser(row: PrismaUser): User {
  return new User({
    id: row.id,
    email: row.email,
    passwordHash: row.passwordHash,
    firstName: row.firstName,
    lastName: row.lastName,
    role: row.role as Role,
    createdAt: row.createdAt,
  });
}

export function toVenue(row: PrismaVenue): Venue {
  return new Venue({
    id: row.id,
    name: row.name,
    address: row.address,
    capacity: row.capacity,
  });
}

export function toEvent(row: PrismaEvent): Event {
  return new Event({
    id: row.id,
    title: row.title,
    description: row.description,
    venueId: row.venueId,
    organizerId: row.organizerId,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    status: row.status as EventStatus,
    minRole: row.minRole as Role,
    createdAt: row.createdAt,
  });
}

export function toTimeSlot(row: PrismaTimeSlot): TimeSlot {
  return new TimeSlot({
    id: row.id,
    eventId: row.eventId,
    startsAt: row.startsAt,
    endsAt: row.endsAt,
    capacity: row.capacity,
  });
}

export function toReservation(row: PrismaReservation): Reservation {
  return new Reservation({
    id: row.id,
    userId: row.userId,
    slotId: row.slotId,
    status: row.status as ReservationStatus,
    createdAt: row.createdAt,
    cancelledAt: row.cancelledAt,
    checkedInAt: row.checkedInAt,
  });
}
