import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminListReservationsUseCase } from '../../../application/reservations/admin-list-reservations.usecase';
import { AdminListEventsUseCase } from '../../../application/events/admin-list-events.usecase';
import { AdminListUsersUseCase } from '../../../application/users/admin-list-users.usecase';
import { ChangeUserRoleUseCase } from '../../../application/users/change-user-role.usecase';
import { Role } from '../../../domain/users/role';
import { CurrentUser, CurrentUserContext } from '../../../shared/decorators/current-user.decorator';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { AdminReservationResponseDto, toAdminReservationResponse } from '../dto/reservation-response.dto';
import { EventResponseDto, toEventResponse } from '../dto/event-response.dto';
import { UserResponseDto, toUserResponse } from '../dto/user-response.dto';
import { ChangeUserRoleDto } from './dto/change-user-role.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly listReservations: AdminListReservationsUseCase,
    private readonly listEvents: AdminListEventsUseCase,
    private readonly listUsers: AdminListUsersUseCase,
    private readonly changeUserRole: ChangeUserRoleUseCase,
  ) {}

  @Get('events')
  @ApiOperation({ summary: 'Tous les événements, tous statuts confondus (ADMIN).' })
  @ApiOkResponse({ type: [EventResponseDto] })
  async events(): Promise<EventResponseDto[]> {
    const events = await this.listEvents.execute();
    return events.map(toEventResponse);
  }

  @Get('reservations')
  @ApiOperation({ summary: 'Toutes les réservations (ADMIN).' })
  @ApiOkResponse({ type: [AdminReservationResponseDto] })
  async reservations(): Promise<AdminReservationResponseDto[]> {
    const views = await this.listReservations.execute();
    return views.map(toAdminReservationResponse);
  }

  @Get('users')
  @ApiOperation({ summary: 'Tous les utilisateurs (ADMIN).' })
  @ApiOkResponse({ type: [UserResponseDto] })
  async users(): Promise<UserResponseDto[]> {
    const users = await this.listUsers.execute();
    return users.map(toUserResponse);
  }

  @Patch('users/:id/role')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Changer le rôle d'un utilisateur (ADMIN, hors soi-même)." })
  @ApiOkResponse({ type: UserResponseDto })
  async setUserRole(
    @Param('id') id: string,
    @Body() dto: ChangeUserRoleDto,
    @CurrentUser() current: CurrentUserContext,
  ): Promise<UserResponseDto> {
    const user = await this.changeUserRole.execute({
      targetUserId: id,
      role: dto.role,
      requester: { userId: current.userId, role: current.role },
    });
    return toUserResponse(user);
  }
}
