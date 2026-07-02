import { Role } from '../users/role';
import { EventStatus } from './event-status';

export interface EventProps {
  id: string;
  title: string;
  description: string;
  venueId: string;
  organizerId: string;
  startsAt: Date;
  endsAt: Date;
  status: EventStatus;
  minRole: Role;
  createdAt: Date;
}

export class Event {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly venueId: string;
  readonly organizerId: string;
  readonly startsAt: Date;
  readonly endsAt: Date;
  readonly status: EventStatus;
  readonly minRole: Role;
  readonly createdAt: Date;

  constructor(props: EventProps) {
    this.id = props.id;
    this.title = props.title;
    this.description = props.description;
    this.venueId = props.venueId;
    this.organizerId = props.organizerId;
    this.startsAt = props.startsAt;
    this.endsAt = props.endsAt;
    this.status = props.status;
    this.minRole = props.minRole;
    this.createdAt = props.createdAt;
  }

  isPublished(): boolean {
    return this.status === EventStatus.PUBLISHED;
  }

  isOwnedBy(userId: string): boolean {
    return this.organizerId === userId;
  }
}
