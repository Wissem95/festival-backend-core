import { Role } from '../../domain/users/role';
import { EventStatus } from '../../domain/events/event-status';
import { Event } from '../../domain/events/event.entity';

export interface CreateEventData {
  title: string;
  description: string;
  venueId: string;
  organizerId: string;
  startsAt: Date;
  endsAt: Date;
  status: EventStatus;
  minRole: Role;
}

export interface UpdateEventData {
  title?: string;
  description?: string;
  venueId?: string;
  startsAt?: Date;
  endsAt?: Date;
  status?: EventStatus;
  minRole?: Role;
}

export interface EventRepository {
  findById(id: string): Promise<Event | null>;
  findPublished(): Promise<Event[]>;
  findAll(): Promise<Event[]>;
  create(data: CreateEventData): Promise<Event>;
  update(id: string, data: UpdateEventData): Promise<Event>;
}

export const EVENT_REPOSITORY = Symbol('EventRepository');
