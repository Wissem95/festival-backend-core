import {
  ForbiddenAccessError,
  NotFoundError,
  ValidationError,
} from '../../domain/errors/domain-error';
import { TimeSlot } from '../../domain/events/time-slot.entity';
import { Role } from '../../domain/users/role';
import { EventRepository } from '../ports/event-repository';
import { TimeSlotRepository } from '../ports/time-slot-repository';
import { AuthenticatedActor } from '../auth/authenticated-actor';

export interface CreateTimeSlotInput {
  eventId: string;
  requester: AuthenticatedActor;
  startsAt: Date;
  endsAt: Date;
  capacity: number;
}

export class CreateTimeSlotUseCase {
  constructor(
    private readonly events: EventRepository,
    private readonly slots: TimeSlotRepository,
  ) {}

  async execute(input: CreateTimeSlotInput): Promise<TimeSlot> {
    const event = await this.events.findById(input.eventId);
    if (!event) {
      throw new NotFoundError('Événement', input.eventId);
    }

    const isOwner = event.isOwnedBy(input.requester.userId);
    if (!isOwner && input.requester.role !== Role.ADMIN) {
      throw new ForbiddenAccessError(
        "Vous ne pouvez ajouter des créneaux qu'à vos propres événements.",
      );
    }

    if (input.startsAt.getTime() >= input.endsAt.getTime()) {
      throw new ValidationError('La date de début doit précéder la date de fin.');
    }
    if (input.capacity <= 0) {
      throw new ValidationError('La capacité doit être strictement positive.');
    }
    // Un créneau doit se situer dans la fenêtre de l'événement.
    if (
      input.startsAt.getTime() < event.startsAt.getTime() ||
      input.endsAt.getTime() > event.endsAt.getTime()
    ) {
      throw new ValidationError(
        "Le créneau doit être compris dans les dates de l'événement.",
      );
    }

    return this.slots.create({
      eventId: event.id,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
      capacity: input.capacity,
    });
  }
}
