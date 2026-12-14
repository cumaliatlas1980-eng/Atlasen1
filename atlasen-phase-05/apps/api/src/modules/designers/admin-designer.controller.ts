import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AdminAuthenticatedRequest } from '../admin-auth/admin-auth.types';
import { AdminPermissionGuard } from '../admin-auth/admin-permission.guard';
import { RequireAdminPermissions } from '../admin-auth/admin-permissions.decorator';
import { AdminSessionGuard } from '../admin-auth/admin-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import { ReviewDesignerApplicationDto, ReviewDesignerSubmissionDto } from './designer.dto';
import { DesignerService } from './designer.service';

@ApiTags('administrator-designers')
@Controller('admin/designers')
@UseGuards(AdminSessionGuard, AdminPermissionGuard)
@ApiCookieAuth('atlasen_session')
export class AdminDesignerController {
  constructor(private readonly designers: DesignerService) {}

  @Get('applications')
  @RequireAdminPermissions('designers.applications.read')
  @ApiOperation({ summary: 'List pending designer applications for an MFA-authenticated administrator' })
  listApplications() {
    return this.designers.listAdminApplications();
  }

  @Patch('applications/:designerId/review')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @RequireAdminPermissions('designers.applications.approve')
  @ApiOperation({ summary: 'Approve or reject a pending designer application; approval does not make the profile public' })
  reviewApplication(
    @Req() request: AdminAuthenticatedRequest,
    @Param('designerId', new ParseUUIDPipe()) designerId: string,
    @Body() input: ReviewDesignerApplicationDto,
  ) {
    return this.designers.reviewAdminApplication(
      designerId,
      request.adminAuth!.userId,
      input.decision,
      input.note,
    );
  }

  @Get('submissions')
  @RequireAdminPermissions('designers.submissions.read')
  @ApiOperation({ summary: 'List submitted designer concepts awaiting manual review; private storage keys are never returned' })
  listSubmissions() {
    return this.designers.listAdminSubmissions();
  }

  @Patch('submissions/:submissionId/review')
  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @RequireAdminPermissions('designers.submissions.review')
  @ApiOperation({ summary: 'Request changes, approve or reject a submitted concept; approval is not a license or production authorization' })
  reviewSubmission(
    @Req() request: AdminAuthenticatedRequest,
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
    @Body() input: ReviewDesignerSubmissionDto,
  ) {
    return this.designers.reviewAdminSubmission(
      submissionId,
      request.adminAuth!.userId,
      input.decision,
      input.note,
    );
  }
}
