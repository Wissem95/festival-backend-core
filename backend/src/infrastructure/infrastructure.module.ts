import { Module, Provider } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { RegisterUserUseCase } from '../application/auth/register-user.usecase';
import { LoginUseCase } from '../application/auth/login.usecase';
import { GetCurrentUserUseCase } from '../application/auth/get-current-user.usecase';
import { ListPublishedEventsUseCase } from '../application/events/list-published-events.usecase';
import { GetEventDetailsUseCase } from '../application/events/get-event-details.usecase';
import { CreateEventUseCase } from '../application/events/create-event.usecase';
import { UpdateEventUseCase } from '../application/events/update-event.usecase';
import { CreateTimeSlotUseCase } from '../application/events/create-time-slot.usecase';
import { AdminListEventsUseCase } from '../application/events/admin-list-events.usecase';
import { ReserveSlotUseCase } from '../application/reservations/reserve-slot.usecase';
import { CancelReservationUseCase } from '../application/reservations/cancel-reservation.usecase';
import { ListMyReservationsUseCase } from '../application/reservations/list-my-reservations.usecase';
import { CheckInReservationUseCase } from '../application/reservations/check-in-reservation.usecase';
import { AdminListReservationsUseCase } from '../application/reservations/admin-list-reservations.usecase';
import { AdminListUsersUseCase } from '../application/users/admin-list-users.usecase';
import { ChangeUserRoleUseCase } from '../application/users/change-user-role.usecase';
import { ListVenuesUseCase } from '../application/venues/list-venues.usecase';

import { EVENT_REPOSITORY, EventRepository } from '../application/ports/event-repository';
import { PASSWORD_HASHER, PasswordHasher } from '../application/ports/password-hasher';
import {
  RESERVATION_REPOSITORY,
  ReservationRepository,
} from '../application/ports/reservation-repository';
import { TIME_SLOT_REPOSITORY, TimeSlotRepository } from '../application/ports/time-slot-repository';
import { TOKEN_SERVICE, TokenService } from '../application/ports/token-service';
import { UNIT_OF_WORK, UnitOfWork } from '../application/ports/unit-of-work';
import { USER_REPOSITORY, UserRepository } from '../application/ports/user-repository';
import { VENUE_REPOSITORY, VenueRepository } from '../application/ports/venue-repository';

import { PrismaService } from './prisma/prisma.service';
import { BcryptPasswordHasher } from './auth/bcrypt-password-hasher';
import { JwtTokenService } from './auth/jwt-token-service';
import { PrismaEventRepository } from './repositories/prisma-event.repository';
import { PrismaReservationRepository } from './repositories/prisma-reservation.repository';
import { PrismaTimeSlotRepository } from './repositories/prisma-time-slot.repository';
import { PrismaUnitOfWork } from './repositories/prisma-unit-of-work';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { PrismaVenueRepository } from './repositories/prisma-venue.repository';

// Liaison ports -> implémentations concrètes (Prisma / bcrypt / JWT).
const adapters: Provider[] = [
  { provide: USER_REPOSITORY, useFactory: (p: PrismaService) => new PrismaUserRepository(p), inject: [PrismaService] },
  { provide: VENUE_REPOSITORY, useFactory: (p: PrismaService) => new PrismaVenueRepository(p), inject: [PrismaService] },
  { provide: EVENT_REPOSITORY, useFactory: (p: PrismaService) => new PrismaEventRepository(p), inject: [PrismaService] },
  { provide: TIME_SLOT_REPOSITORY, useFactory: (p: PrismaService) => new PrismaTimeSlotRepository(p), inject: [PrismaService] },
  { provide: RESERVATION_REPOSITORY, useFactory: (p: PrismaService) => new PrismaReservationRepository(p), inject: [PrismaService] },
  { provide: UNIT_OF_WORK, useFactory: (p: PrismaService) => new PrismaUnitOfWork(p), inject: [PrismaService] },
  { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
  { provide: TOKEN_SERVICE, useClass: JwtTokenService },
];

// Instanciation des use cases (classes de la couche application, sans décorateur Nest).
const useCases: Provider[] = [
  {
    provide: RegisterUserUseCase,
    useFactory: (users: UserRepository, hasher: PasswordHasher) =>
      new RegisterUserUseCase(users, hasher),
    inject: [USER_REPOSITORY, PASSWORD_HASHER],
  },
  {
    provide: LoginUseCase,
    useFactory: (users: UserRepository, hasher: PasswordHasher, tokens: TokenService) =>
      new LoginUseCase(users, hasher, tokens),
    inject: [USER_REPOSITORY, PASSWORD_HASHER, TOKEN_SERVICE],
  },
  {
    provide: GetCurrentUserUseCase,
    useFactory: (users: UserRepository) => new GetCurrentUserUseCase(users),
    inject: [USER_REPOSITORY],
  },
  {
    provide: ListPublishedEventsUseCase,
    useFactory: (events: EventRepository) => new ListPublishedEventsUseCase(events),
    inject: [EVENT_REPOSITORY],
  },
  {
    provide: AdminListEventsUseCase,
    useFactory: (events: EventRepository) => new AdminListEventsUseCase(events),
    inject: [EVENT_REPOSITORY],
  },
  {
    provide: GetEventDetailsUseCase,
    useFactory: (
      events: EventRepository,
      slots: TimeSlotRepository,
      reservations: ReservationRepository,
    ) => new GetEventDetailsUseCase(events, slots, reservations),
    inject: [EVENT_REPOSITORY, TIME_SLOT_REPOSITORY, RESERVATION_REPOSITORY],
  },
  {
    provide: CreateEventUseCase,
    useFactory: (events: EventRepository, venues: VenueRepository) =>
      new CreateEventUseCase(events, venues),
    inject: [EVENT_REPOSITORY, VENUE_REPOSITORY],
  },
  {
    provide: UpdateEventUseCase,
    useFactory: (events: EventRepository, venues: VenueRepository) =>
      new UpdateEventUseCase(events, venues),
    inject: [EVENT_REPOSITORY, VENUE_REPOSITORY],
  },
  {
    provide: CreateTimeSlotUseCase,
    useFactory: (events: EventRepository, slots: TimeSlotRepository) =>
      new CreateTimeSlotUseCase(events, slots),
    inject: [EVENT_REPOSITORY, TIME_SLOT_REPOSITORY],
  },
  {
    provide: ReserveSlotUseCase,
    useFactory: (uow: UnitOfWork) => new ReserveSlotUseCase(uow),
    inject: [UNIT_OF_WORK],
  },
  {
    provide: CancelReservationUseCase,
    useFactory: (uow: UnitOfWork) => new CancelReservationUseCase(uow),
    inject: [UNIT_OF_WORK],
  },
  {
    provide: ListMyReservationsUseCase,
    useFactory: (
      reservations: ReservationRepository,
      slots: TimeSlotRepository,
      events: EventRepository,
    ) => new ListMyReservationsUseCase(reservations, slots, events),
    inject: [RESERVATION_REPOSITORY, TIME_SLOT_REPOSITORY, EVENT_REPOSITORY],
  },
  {
    provide: CheckInReservationUseCase,
    useFactory: (uow: UnitOfWork) => new CheckInReservationUseCase(uow),
    inject: [UNIT_OF_WORK],
  },
  {
    provide: AdminListReservationsUseCase,
    useFactory: (
      reservations: ReservationRepository,
      users: UserRepository,
      slots: TimeSlotRepository,
      events: EventRepository,
    ) => new AdminListReservationsUseCase(reservations, users, slots, events),
    inject: [RESERVATION_REPOSITORY, USER_REPOSITORY, TIME_SLOT_REPOSITORY, EVENT_REPOSITORY],
  },
  {
    provide: AdminListUsersUseCase,
    useFactory: (users: UserRepository) => new AdminListUsersUseCase(users),
    inject: [USER_REPOSITORY],
  },
  {
    provide: ChangeUserRoleUseCase,
    useFactory: (users: UserRepository) => new ChangeUserRoleUseCase(users),
    inject: [USER_REPOSITORY],
  },
  {
    provide: ListVenuesUseCase,
    useFactory: (venues: VenueRepository) => new ListVenuesUseCase(venues),
    inject: [VENUE_REPOSITORY],
  },
];

@Module({
  imports: [
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: config.get<string>('JWT_EXPIRES_IN') ?? '1d' },
      }),
    }),
  ],
  providers: [...adapters, ...useCases],
  exports: [
    RegisterUserUseCase,
    LoginUseCase,
    GetCurrentUserUseCase,
    ListPublishedEventsUseCase,
    GetEventDetailsUseCase,
    CreateEventUseCase,
    UpdateEventUseCase,
    CreateTimeSlotUseCase,
    ReserveSlotUseCase,
    CancelReservationUseCase,
    ListMyReservationsUseCase,
    CheckInReservationUseCase,
    AdminListReservationsUseCase,
    AdminListUsersUseCase,
    ChangeUserRoleUseCase,
    AdminListEventsUseCase,
    ListVenuesUseCase,
    TOKEN_SERVICE,
  ],
})
export class InfrastructureModule {}
