import { Body, Controller, Get, Headers, Post, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CustomerSessionGuard } from '../auth/customer-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import { CreateReturnRequestDto } from './return.dto';
import { ReturnService } from './return.service';

@ApiTags('customer-returns')
@Controller('customers/me/returns')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class ReturnController {
  constructor(private readonly returns: ReturnService) {}

  @Get()
  @ApiOperation({ summary: 'List return requests belonging to the authenticated customer' })
  list(@Req() request: AuthenticatedRequest) {
    return this.returns.list(request.auth!.customerId);
  }

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Request return of delivered items from an owned order' })
  create(@Req() request: AuthenticatedRequest, @Body() input: CreateReturnRequestDto, @Headers('idempotency-key') idempotencyKey?: string) {
    return this.returns.create(request.auth!.customerId, request.auth!.userId, input, idempotencyKey);
  }
}
