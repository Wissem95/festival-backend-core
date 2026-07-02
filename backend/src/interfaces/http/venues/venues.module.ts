import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../../infrastructure/infrastructure.module';
import { SecurityModule } from '../../../shared/security.module';
import { VenuesController } from './venues.controller';

@Module({
  imports: [InfrastructureModule, SecurityModule],
  controllers: [VenuesController],
})
export class VenuesModule {}
