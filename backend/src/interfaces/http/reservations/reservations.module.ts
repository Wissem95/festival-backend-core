import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../../infrastructure/infrastructure.module';
import { SecurityModule } from '../../../shared/security.module';
import { ReservationsController } from './reservations.controller';

@Module({
  imports: [InfrastructureModule, SecurityModule],
  controllers: [ReservationsController],
})
export class ReservationsModule {}
