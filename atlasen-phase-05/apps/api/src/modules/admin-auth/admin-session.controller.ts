import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermissionGuard } from './admin-permission.guard';
import { RequireAdminPermissions } from './admin-permissions.decorator';
import { AdminSessionGuard } from './admin-session.guard';
import type { AdminAuthenticatedRequest } from './admin-auth.types';

@ApiTags('administrator-security')
@Controller('admin/security')
@UseGuards(AdminSessionGuard, AdminPermissionGuard)
@ApiCookieAuth('atlasen_session')
export class AdminSessionController {
  @Get('session')
  @RequireAdminPermissions('admin.session.read')
  @ApiOperation({ summary: 'Return the authenticated administrator session and effective permissions' })
  session(@Req() request: AdminAuthenticatedRequest) {
    const actor = request.adminAuth!;
    return {
      adminUserId: actor.adminUserId,
      roleCodes: actor.roleCodes,
      permissions: actor.permissions,
      mfaSessionRequired: true,
    };
  }
}
