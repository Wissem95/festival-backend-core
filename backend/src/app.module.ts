import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { PrismaModule } from './infrastructure/prisma/prisma.module';
import { DomainExceptionFilter } from './shared/errors/domain-exception.filter';
import { AuthModule } from './interfaces/http/auth/auth.module';
import { EventsModule } from './interfaces/http/events/events.module';
import { VenuesModule } from './interfaces/http/venues/venues.module';
import { ReservationsModule } from './interfaces/http/reservations/reservations.module';
import { AdminModule } from './interfaces/http/admin/admin.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    EventsModule,
    VenuesModule,
    ReservationsModule,
    AdminModule,
  ],
  providers: [
    // Filtre global : traduit les erreurs métier en réponses HTTP cohérentes.
    { provide: APP_FILTER, useClass: DomainExceptionFilter },
  ],
})
export class AppModule {}
