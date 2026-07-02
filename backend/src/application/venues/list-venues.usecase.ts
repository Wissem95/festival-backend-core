import { Venue } from '../../domain/venues/venue.entity';
import { VenueRepository } from '../ports/venue-repository';

export class ListVenuesUseCase {
  constructor(private readonly venues: VenueRepository) {}

  execute(): Promise<Venue[]> {
    return this.venues.findAll();
  }
}
