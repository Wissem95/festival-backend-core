import { Venue } from '../../domain/venues/venue.entity';
import { VenueRepository } from '../../application/ports/venue-repository';
import { PrismaModelClient } from '../prisma/prisma.service';
import { toVenue } from './mappers';

export class PrismaVenueRepository implements VenueRepository {
  constructor(private readonly prisma: PrismaModelClient) {}

  async findById(id: string): Promise<Venue | null> {
    const row = await this.prisma.venue.findUnique({ where: { id } });
    return row ? toVenue(row) : null;
  }

  async findAll(): Promise<Venue[]> {
    const rows = await this.prisma.venue.findMany({ orderBy: { name: 'asc' } });
    return rows.map(toVenue);
  }
}
