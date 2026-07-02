import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { ListPublishedEventsUseCase } from '../../../application/events/list-published-events.usecase';
import { GetEventDetailsUseCase } from '../../../application/events/get-event-details.usecase';
import { CreateEventUseCase } from '../../../application/events/create-event.usecase';
import { UpdateEventUseCase } from '../../../application/events/update-event.usecase';
import { CreateTimeSlotUseCase } from '../../../application/events/create-time-slot.usecase';
import { Role } from '../../../domain/users/role';
import { CurrentUser, CurrentUserContext } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../../shared/guards/optional-jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import {
  EventDetailsResponseDto,
  EventResponseDto,
  TimeSlotResponseDto,
  toEventResponse,
  toSlotAvailability,
  toTimeSlotResponse,
} from '../dto/event-response.dto';
import { CreateEventDto } from './dto/create-event.dto';
import { CreateTimeSlotDto } from './dto/create-time-slot.dto';
import { UpdateEventDto } from './dto/update-event.dto';

@ApiTags('events')
@Controller('events')
export class EventsController {
  constructor(
    private readonly listPublished: ListPublishedEventsUseCase,
    private readonly getDetails: GetEventDetailsUseCase,
    private readonly createEvent: CreateEventUseCase,
    private readonly updateEvent: UpdateEventUseCase,
    private readonly createSlot: CreateTimeSlotUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Liste publique des événements publiés.' })
  @ApiOkResponse({ type: [EventResponseDto] })
  async list(): Promise<EventResponseDto[]> {
    const events = await this.listPublished.execute();
    return events.map(toEventResponse);
  }

  @Get(':id')
  @UseGuards(OptionalJwtAuthGuard)
  @ApiOperation({
    summary: "Détail d'un événement avec ses créneaux et la disponibilité.",
  })
  @ApiOkResponse({ type: EventDetailsResponseDto })
  async detail(
    @Param('id') id: string,
    @CurrentUser() current?: CurrentUserContext,
  ): Promise<EventDetailsResponseDto> {
    const details = await this.getDetails.execute({
      eventId: id,
      requester: current ? { userId: current.userId, role: current.role } : undefined,
    });
    return {
      event: toEventResponse(details.event),
      slots: details.slots.map(toSlotAvailability),
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Créer un événement (ORGANIZER ou ADMIN).' })
  @ApiCreatedResponse({ type: EventResponseDto })
  async create(
    @Body() dto: CreateEventDto,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<EventResponseDto> {
    const event = await this.createEvent.execute({
      organizerId: current.userId,
      title: dto.title,
      description: dto.description,
      venueId: dto.venueId,
      startsAt: new Date(dto.startsAt),
      endsAt: new Date(dto.endsAt),
      status: dto.status,
      minRole: dto.minRole,
    });
    return toEventResponse(event);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Modifier un événement (propriétaire ou ADMIN).' })
  @ApiOkResponse({ type: EventResponseDto })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateEventDto,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<EventResponseDto> {
    const event = await this.updateEvent.execute({
      eventId: id,
      requester: { userId: current.userId, role: current.role },
      patch: {
        title: dto.title,
        description: dto.description,
        venueId: dto.venueId,
        startsAt: dto.startsAt ? new Date(dto.startsAt) : undefined,
        endsAt: dto.endsAt ? new Date(dto.endsAt) : undefined,
        status: dto.status,
        minRole: dto.minRole,
      },
    });
    return toEventResponse(event);
  }

  @Post(':id/slots')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ORGANIZER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Ajouter un créneau à un événement (propriétaire ou ADMIN).' })
  @ApiCreatedResponse({ type: TimeSlotResponseDto })
  async addSlot(
    @Param('id') id: string,
    @Body() dto: CreateTimeSlotDto,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<TimeSlotResponseDto> {
    const slot = await this.createSlot.execute({
      eventId: id,
      requester: { userId: current.userId, role: current.role },
      startsAt: new Date(dto.startsAt),
      endsAt: new Date(dto.endsAt),
      capacity: dto.capacity,
    });
    return toTimeSlotResponse(slot);
  }
}
