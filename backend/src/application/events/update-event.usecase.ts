import {
  ForbiddenAccessError,
  NotFoundError,
  ValidationError,
} from '../../domain/errors/domain-error';
import { EventStatus } from '../../domain/events/event-status';
import { Event } from '../../domain/events/event.entity';
import { Role } from '../../domain/users/role';
import { EventRepository, UpdateEventData } from '../ports/event-repository';
import { VenueRepository } from '../ports/venue-repository';
import { AuthenticatedActor } from '../auth/authenticated-actor';

export interface UpdateEventInput {
  eventId: string;
  requester: AuthenticatedActor;
  patch: {
    title?: string;
    description?: string;
    venueId?: string;
    startsAt?: Date;
    endsAt?: Date;
    status?: EventStatus;
    minRole?: Role;
  };
}

export class UpdateEventUseCase {
  constructor(
    private readonly events: EventRepository,
    private readonly venues: VenueRepository,
  ) {}

  async execute(input: UpdateEventInput): Promise<Event> {
    const event = await this.events.findById(input.eventId);
    if (!event) {
      throw new NotFoundError('Événement', input.eventId);
    }

    // Seul l'organisateur propriétaire ou un ADMIN peut modifier un événement.
    const isOwner = event.isOwnedBy(input.requester.userId);
    if (!isOwner && input.requester.role !== Role.ADMIN) {
      throw new ForbiddenAccessError("Vous ne pouvez modifier que vos propres événements.");
    }

    const patch = input.patch;
    if (patch.venueId) {
      const venue = await this.venues.findById(patch.venueId);
      if (!venue) {
        throw new NotFoundError('Lieu', patch.venueId);
      }
    }

    const startsAt = patch.startsAt ?? event.startsAt;
    const endsAt = patch.endsAt ?? event.endsAt;
    if (startsAt.getTime() >= endsAt.getTime()) {
      throw new ValidationError('La date de début doit précéder la date de fin.');
    }

    const data: UpdateEventData = {
      title: patch.title?.trim(),
      description: patch.description?.trim(),
      venueId: patch.venueId,
      startsAt: patch.startsAt,
      endsAt: patch.endsAt,
      status: patch.status,
      minRole: patch.minRole,
    };

    return this.events.update(event.id, data);
  }
}
