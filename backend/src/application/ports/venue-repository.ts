import { Venue } from '../../domain/venues/venue.entity';

export interface VenueRepository {
  findById(id: string): Promise<Venue | null>;
  findAll(): Promise<Venue[]>;
}

export const VENUE_REPOSITORY = Symbol('VenueRepository');
