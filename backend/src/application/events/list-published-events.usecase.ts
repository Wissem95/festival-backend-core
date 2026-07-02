import { Event } from '../../domain/events/event.entity';
import { EventRepository } from '../ports/event-repository';

export class ListPublishedEventsUseCase {
  constructor(private readonly events: EventRepository) {}

  execute(): Promise<Event[]> {
    return this.events.findPublished();
  }
}
