import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../../infrastructure/infrastructure.module';
import { SecurityModule } from '../../../shared/security.module';
import { EventsController } from './events.controller';

@Module({
  imports: [InfrastructureModule, SecurityModule],
  controllers: [EventsController],
})
export class EventsModule {}
