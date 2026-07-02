import { EventRepository } from './event-repository';
import { ReservationRepository } from './reservation-repository';
import { TimeSlotRepository } from './time-slot-repository';
import { UserRepository } from './user-repository';
import { VenueRepository } from './venue-repository';

// Ensemble de repositories liés à une même transaction. Fourni par l'UnitOfWork
// afin que la réservation d'un créneau (lecture de la capacité + écriture) soit atomique.
export interface RepositoryContext {
  users: UserRepository;
  events: EventRepository;
  venues: VenueRepository;
  slots: TimeSlotRepository;
  reservations: ReservationRepository;
}

export interface UnitOfWork {
  execute<T>(work: (ctx: RepositoryContext) => Promise<T>): Promise<T>;
}

export const UNIT_OF_WORK = Symbol('UnitOfWork');
