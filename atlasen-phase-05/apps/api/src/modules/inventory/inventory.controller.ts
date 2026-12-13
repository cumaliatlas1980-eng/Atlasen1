import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AdminPermissionGuard } from '../admin-auth/admin-permission.guard';
import { RequireAdminPermissions } from '../admin-auth/admin-permissions.decorator';
import { AdminSessionGuard } from '../admin-auth/admin-session.guard';
import { AtlasenDatabase } from '@atlasen/database';

@ApiTags('inventory-administration')
@Controller('admin/inventory')
@UseGuards(AdminSessionGuard, AdminPermissionGuard)
@ApiCookieAuth('atlasen_session')
export class InventoryController {
  constructor(private readonly database: AtlasenDatabase) {}

  @Get('health')
  @RequireAdminPermissions('inventory.health.read')
  @ApiOperation({ summary: 'Read coarse inventory storage health for an MFA-authenticated administrator; no stock quantities are exposed' })
  async status() {
    try {
      await this.database.inventoryBalance.findFirst({ select: { id: true } });
      return { status: 'available', stockQuantitiesExposed: false } as const;
    } catch {
      return { status: 'unavailable', stockQuantitiesExposed: false } as const;
    }
  }
}
