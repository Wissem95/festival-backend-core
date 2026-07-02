import { NotFoundError } from '../../domain/errors/domain-error';
import { Event } from '../../domain/events/event.entity';
import { TimeSlot } from '../../domain/events/time-slot.entity';
import { Role } from '../../domain/users/role';
import { EventRepository } from '../ports/event-repository';
import { ReservationRepository } from '../ports/reservation-repository';
import { TimeSlotRepository } from '../ports/time-slot-repository';
import { AuthenticatedActor } from '../auth/authenticated-actor';

export interface SlotAvailability {
  slot: TimeSlot;
  reserved: number;
  remaining: number;
}

export interface EventDetails {
  event: Event;
  slots: SlotAvailability[];
}

export interface GetEventDetailsInput {
  eventId: string;
  requester?: AuthenticatedActor;
}

export class GetEventDetailsUseCase {
  constructor(
    private readonly events: EventRepository,
    private readonly slots: TimeSlotRepository,
    private readonly reservations: ReservationRepository,
  ) {}

  async execute(input: GetEventDetailsInput): Promise<EventDetails> {
    const event = await this.events.findById(input.eventId);
    if (!event) {
      throw new NotFoundError('Événement', input.eventId);
    }

    // Un événement non publié n'est visible que par son organisateur ou un ADMIN.
    if (!event.isPublished() && !this.canSeeDraft(event, input.requester)) {
      throw new NotFoundError('Événement', input.eventId);
    }

    const slots = await this.slots.findByEvent(event.id);
    const availability: SlotAvailability[] = [];
    for (const slot of slots) {
      const reserved = await this.reservations.countActiveBySlot(slot.id);
      availability.push({
        slot,
        reserved,
        remaining: Math.max(0, slot.capacity - reserved),
      });
    }

    return { event, slots: availability };
  }

  private canSeeDraft(event: Event, requester?: AuthenticatedActor): boolean {
    if (!requester) {
      return false;
    }
    return requester.role === Role.ADMIN || event.isOwnedBy(requester.userId);
  }
}
