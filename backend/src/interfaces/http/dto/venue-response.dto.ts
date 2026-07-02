import { ApiProperty } from '@nestjs/swagger';
import { Venue } from '../../../domain/venues/venue.entity';

export class VenueResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  address: string;

  @ApiProperty()
  capacity: number;
}

export function toVenueResponse(venue: Venue): VenueResponseDto {
  return { id: venue.id, name: venue.name, address: venue.address, capacity: venue.capacity };
}
