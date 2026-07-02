import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../../infrastructure/infrastructure.module';
import { SecurityModule } from '../../../shared/security.module';
import { AdminController } from './admin.controller';

@Module({
  imports: [InfrastructureModule, SecurityModule],
  controllers: [AdminController],
})
export class AdminModule {}
