import { BadRequestException, Body, Controller, Get, Header, Param, ParseUUIDPipe, Patch, Post, Req, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiBody, ApiConsumes, ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Readable } from 'node:stream';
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
import { DesignerAssetService, type UploadedDesignerImage } from './designer-asset.service';
import { MAX_DESIGNER_IMAGE_BYTES } from './designer-asset.policy';

@ApiTags('designers')
@Controller('designers/me')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class DesignerController {
  constructor(
    private readonly designers: DesignerService,
    private readonly assets: DesignerAssetService,
  ) {}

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
  @Post('submissions/:submissionId/assets')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_DESIGNER_IMAGE_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } }, required: ['file'] } })
  @ApiOperation({ summary: 'Upload a JPEG, PNG or WebP design image to private quarantine; no asset is marked clean automatically' })
  uploadAsset(
    @Req() request: AuthenticatedRequest,
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
    @UploadedFile() file?: UploadedDesignerImage,
  ) {
    if (!file) throw new BadRequestException('Choose one JPEG, PNG or WebP image');
    return this.assets.upload(request.auth!.customerId, request.auth!.userId, submissionId, file);
  }

  @Get('submissions/:submissionId/assets/:assetId/content')
  @Header('Cache-Control', 'private, no-store')
  @Header('X-Content-Type-Options', 'nosniff')
  @Header('Content-Security-Policy', "default-src 'none'; sandbox")
  @ApiOperation({ summary: 'Stream a designer asset only after a verified security scan marks it CLEAN and ownership is confirmed' })
  async assetContent(
    @Req() request: AuthenticatedRequest,
    @Param('submissionId', new ParseUUIDPipe()) submissionId: string,
    @Param('assetId', new ParseUUIDPipe()) assetId: string,
  ) {
    const asset = await this.assets.getCleanAsset(request.auth!.customerId, submissionId, assetId);
    const nodeStream = Readable.from((async function* () {
      const reader = asset.stream.getReader();
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) return;
          yield Buffer.from(value);
        }
      } finally {
        reader.releaseLock();
      }
    })());

    return new StreamableFile(nodeStream, {
      type: asset.contentType,
      disposition: `inline; filename*=UTF-8''${encodeURIComponent(asset.originalFilename)}`,
    });
  }

}
