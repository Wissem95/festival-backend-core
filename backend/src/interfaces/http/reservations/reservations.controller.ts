import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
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
import { ReserveSlotUseCase } from '../../../application/reservations/reserve-slot.usecase';
import { CancelReservationUseCase } from '../../../application/reservations/cancel-reservation.usecase';
import { ListMyReservationsUseCase } from '../../../application/reservations/list-my-reservations.usecase';
import { CheckInReservationUseCase } from '../../../application/reservations/check-in-reservation.usecase';
import { Role } from '../../../domain/users/role';
import { CurrentUser, CurrentUserContext } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import {
  MyReservationResponseDto,
  ReservationResponseDto,
  toMyReservationResponse,
  toReservationResponse,
} from '../dto/reservation-response.dto';
import { CreateReservationDto } from './dto/create-reservation.dto';

@ApiTags('reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(
    private readonly reserveSlot: ReserveSlotUseCase,
    private readonly listMine: ListMyReservationsUseCase,
    private readonly cancel: CancelReservationUseCase,
    private readonly checkIn: CheckInReservationUseCase,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Réserver un créneau (applique toutes les règles métier).' })
  @ApiCreatedResponse({ type: ReservationResponseDto })
  async reserve(
    @Body() dto: CreateReservationDto,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<ReservationResponseDto> {
    const reservation = await this.reserveSlot.execute({
      userId: current.userId,
      slotId: dto.slotId,
    });
    return toReservationResponse(reservation);
  }

  @Get('me')
  @ApiOperation({ summary: 'Mes réservations.' })
  @ApiOkResponse({ type: [MyReservationResponseDto] })
  async mine(@CurrentUser() current: CurrentUserContext): Promise<MyReservationResponseDto[]> {
    const views = await this.listMine.execute(current.userId);
    return views.map(toMyReservationResponse);
  }

  @Patch(':id/cancel')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Annuler une réservation (propriétaire ou ADMIN).' })
  @ApiOkResponse({ type: ReservationResponseDto })
  async cancelReservation(
    @Param('id') id: string,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<ReservationResponseDto> {
    const reservation = await this.cancel.execute({
      reservationId: id,
      requester: { userId: current.userId, role: current.role },
    });
    return toReservationResponse(reservation);
  }

  @Patch(':id/check-in')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RolesGuard)
  @Roles(Role.STAFF, Role.ORGANIZER)
  @ApiOperation({ summary: 'Valider une réservation (STAFF, ORGANIZER concerné ou ADMIN).' })
  @ApiOkResponse({ type: ReservationResponseDto })
  async checkInReservation(
    @Param('id') id: string,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<ReservationResponseDto> {
    const reservation = await this.checkIn.execute({
      reservationId: id,
      requester: { userId: current.userId, role: current.role },
    });
    return toReservationResponse(reservation);
  }
}
