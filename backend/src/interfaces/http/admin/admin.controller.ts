import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminListReservationsUseCase } from '../../../application/reservations/admin-list-reservations.usecase';
import { AdminListUsersUseCase } from '../../../application/users/admin-list-users.usecase';
import { Role } from '../../../domain/users/role';
import { Roles } from '../../../shared/decorators/roles.decorator';
import { JwtAuthGuard } from '../../../shared/guards/jwt-auth.guard';
import { RolesGuard } from '../../../shared/guards/roles.guard';
import { AdminReservationResponseDto, toAdminReservationResponse } from '../dto/reservation-response.dto';
import { UserResponseDto, toUserResponse } from '../dto/user-response.dto';

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly listReservations: AdminListReservationsUseCase,
    private readonly listUsers: AdminListUsersUseCase,
  ) {}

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
}
