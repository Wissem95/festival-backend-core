import { NotFoundError, ValidationError } from '../../domain/errors/domain-error';
import { EventStatus } from '../../domain/events/event-status';
import { Event } from '../../domain/events/event.entity';
import { Role } from '../../domain/users/role';
import { EventRepository } from '../ports/event-repository';
import { VenueRepository } from '../ports/venue-repository';

export interface CreateEventInput {
  organizerId: string;
  title: string;
  description: string;
  venueId: string;
  startsAt: Date;
  endsAt: Date;
  status?: EventStatus;
  minRole?: Role;
}

export class CreateEventUseCase {
  constructor(
    private readonly events: EventRepository,
    private readonly venues: VenueRepository,
  ) {}

  async execute(input: CreateEventInput): Promise<Event> {
    if (input.startsAt.getTime() >= input.endsAt.getTime()) {
      throw new ValidationError('La date de début doit précéder la date de fin.');
    }

    const venue = await this.venues.findById(input.venueId);
    if (!venue) {
      throw new NotFoundError('Lieu', input.venueId);
    }

    return this.events.create({
      title: input.title.trim(),
      description: input.description.trim(),
      venueId: input.venueId,
      organizerId: input.organizerId,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      status: input.status ?? EventStatus.DRAFT,
      minRole: input.minRole ?? Role.VISITOR,
    });
  }
}
