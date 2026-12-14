import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CustomerSessionGuard } from '../auth/customer-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import {
  ApplyDesignerProfileDto,
  CreateDesignerSubmissionDto,
  UpdateDesignerSubmissionDto,
} from './designer.dto';
import { DesignerService } from './designer.service';

@ApiTags('designers')
@Controller('designers/me')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class DesignerController {
  constructor(private readonly designers: DesignerService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Read the current customer account designer application/profile' })
  profile(@Req() request: AuthenticatedRequest) {
    return this.designers.getProfile(request.auth!.customerId);
  }

  @Post('profile')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Create one designer application using the existing verified customer account' })
  apply(@Req() request: AuthenticatedRequest, @Body() input: ApplyDesignerProfileDto) {
    return this.designers.apply(request.auth!.customerId, request.auth!.userId, input);
  }

  @Get('submissions')
  @ApiOperation({ summary: 'List design submissions owned by the authenticated designer' })
  listSubmissions(@Req() request: AuthenticatedRequest) {
    return this.designers.listSubmissions(request.auth!.customerId);
  }

  @Post('submissions')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Create a design submission draft' })
  createSubmission(@Req() request: AuthenticatedRequest, @Body() input: CreateDesignerSubmissionDto) {
    return this.designers.createSubmission(request.auth!.customerId, request.auth!.userId, input);
  }

  @Get('submissions/:submissionId')
  @ApiOperation({ summary: 'Read a design submission only when it belongs to the authenticated designer' })
  getSubmission(
    @Req() request: AuthenticatedRequest,
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
  ) {
    return this.designers.getSubmission(request.auth!.customerId, submissionId);
  }

  @Patch('submissions/:submissionId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Edit a draft or change-requested design submission' })
  updateSubmission(
    @Req() request: AuthenticatedRequest,
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
    @Body() input: UpdateDesignerSubmissionDto,
  ) {
    return this.designers.updateSubmission(request.auth!.customerId, request.auth!.userId, submissionId, input);
  }

  @Post('submissions/:submissionId/submit')
  @Throttle({ default: { limit: 3, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Submit a design after at least one design file has passed the security scan' })
  submitSubmission(
    @Req() request: AuthenticatedRequest,
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
  ) {
    return this.designers.submitSubmission(request.auth!.customerId, request.auth!.userId, submissionId);
  }
}
