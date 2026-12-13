import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CustomerSessionGuard } from './customer-session.guard';
import { SameOriginMutationGuard } from './origin.guard';

@Module({
  controllers: [AuthController],
  providers: [AuthService, CustomerSessionGuard, SameOriginMutationGuard],
  exports: [AuthService, CustomerSessionGuard, SameOriginMutationGuard],
})
export class AuthModule {}
