import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ListVenuesUseCase } from '../../../application/venues/list-venues.usecase';
import { Role } from '../../../domain/users/role';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { VenueResponseDto, toVenueResponse } from '../dto/venue-response.dto';

@ApiTags('venues')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ORGANIZER)
@Controller('venues')
export class VenuesController {
  constructor(private readonly listVenues: ListVenuesUseCase) {}

  @Get()
  @ApiOperation({ summary: 'Liste des lieux (pour la création d\'événements).' })
  @ApiOkResponse({ type: [VenueResponseDto] })
  async list(): Promise<VenueResponseDto[]> {
    const venues = await this.listVenues.execute();
    return venues.map(toVenueResponse);
  }
}
