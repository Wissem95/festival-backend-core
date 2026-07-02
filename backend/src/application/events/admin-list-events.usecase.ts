import { Event } from '../../domain/events/event.entity';
import { EventRepository } from '../ports/event-repository';

// Liste tous les événements quel que soit leur statut (réservé à l'ADMIN).
export class AdminListEventsUseCase {
  constructor(private readonly events: EventRepository) {}

  execute(): Promise<Event[]> {
    return this.events.findAll();
  }
}
