export type Role = 'VISITOR' | 'ORGANIZER' | 'STAFF' | 'ADMIN';
export type EventStatus = 'DRAFT' | 'PUBLISHED' | 'CANCELLED';
export type ReservationStatus = 'CONFIRMED' | 'CANCELLED' | 'CHECKED_IN';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  createdAt: string;
}

export interface Venue {
  id: string;
  name: string;
  address: string;
  capacity: number;
}

export interface AuthResponse {
  accessToken: string;
  user: User;
}

export interface EventSummary {
  id: string;
  title: string;
  description: string;
  venueId: string;
  organizerId: string;
  startsAt: string;
  endsAt: string;
  status: EventStatus;
  minRole: Role;
  createdAt: string;
}

export interface SlotAvailability {
  id: string;
  eventId: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
  reserved: number;
  remaining: number;
}

export interface EventDetails {
  event: EventSummary;
  slots: SlotAvailability[];
}

export interface TimeSlot {
  id: string;
  eventId: string;
  startsAt: string;
  endsAt: string;
  capacity: number;
}

export interface Reservation {
  id: string;
  userId: string;
  slotId: string;
  status: ReservationStatus;
  createdAt: string;
  cancelledAt: string | null;
  checkedInAt: string | null;
}

export interface MyReservation extends Reservation {
  slot: TimeSlot | null;
  event: { id: string; title: string } | null;
}

export interface AdminReservation extends Reservation {
  user: { id: string; email: string; fullName: string } | null;
  slot: TimeSlot | null;
  event: { id: string; title: string } | null;
}
