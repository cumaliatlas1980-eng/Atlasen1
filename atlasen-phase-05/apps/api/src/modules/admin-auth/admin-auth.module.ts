import { Module } from '@nestjs/common';
import { AdminPermissionGuard } from './admin-permission.guard';
import { AdminSessionController } from './admin-session.controller';
import { AdminSessionGuard } from './admin-session.guard';

@Module({
  controllers: [AdminSessionController],
  providers: [AdminSessionGuard, AdminPermissionGuard],
  exports: [AdminSessionGuard, AdminPermissionGuard],
})
export class AdminAuthModule {}
