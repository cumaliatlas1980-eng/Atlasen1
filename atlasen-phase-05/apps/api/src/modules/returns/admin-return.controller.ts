import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AdminPermissionGuard } from '../admin-auth/admin-permission.guard';
import { RequireAdminPermissions } from '../admin-auth/admin-permissions.decorator';
import { AdminSessionGuard } from '../admin-auth/admin-session.guard';
import { parseAdminReturnQueueQuery } from './return.policy';
import { ReturnService } from './return.service';

@ApiTags('administrator-returns')
@Controller('admin/returns')
@UseGuards(AdminSessionGuard, AdminPermissionGuard)
@ApiCookieAuth('atlasen_session')
export class AdminReturnController {
  constructor(private readonly returns: ReturnService) {}

  @Get()
  @RequireAdminPermissions('returns.queue.read')
  @ApiOperation({ summary: 'Read a bounded, permission-protected return operations queue; no status or refund mutation is performed' })
  @ApiQuery({ name: 'status', required: false, enum: ['REQUESTED', 'APPROVED', 'REJECTED', 'LABEL_CREATED', 'IN_TRANSIT', 'RECEIVED', 'INSPECTED', 'REFUNDED', 'CLOSED'] })
  @ApiQuery({ name: 'page', required: false, example: '1' })
  @ApiQuery({ name: 'pageSize', required: false, example: '20' })
  async list(@Query('status') status?: string, @Query('page') page?: string, @Query('pageSize') pageSize?: string) {
    const parsed = parseAdminReturnQueueQuery({ status, page, pageSize });
    if (!parsed) throw new BadRequestException('Invalid return queue filter or pagination');
    return this.returns.listAdmin(parsed);
  }
}
