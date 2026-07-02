import { Module } from '@nestjs/common';
import { InfrastructureModule } from '../../../infrastructure/infrastructure.module';
import { SecurityModule } from '../../../shared/security.module';
import { AuthController } from './auth.controller';

@Module({
  imports: [InfrastructureModule, SecurityModule],
  controllers: [AuthController],
})
export class AuthModule {}
