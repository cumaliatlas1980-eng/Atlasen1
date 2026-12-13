import { Body, Controller, Get, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CustomerSessionGuard } from '../auth/customer-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CreateSupportReplyDto, CreateSupportTicketDto } from './support.dto';
import { SupportService } from './support.service';

@ApiTags('customer-support')
@Controller('customers/me/support')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Get()
  @ApiOperation({ summary: 'List support tickets belonging to the authenticated customer' })
  list(@Req() request: AuthenticatedRequest) {
    return this.support.list(request.auth!.customerId);
  }

  @Get(':ticketId')
  @ApiOperation({ summary: 'Read one support ticket and its messages only when owned by the customer' })
  get(@Req() request: AuthenticatedRequest, @Param('ticketId', new ParseUUIDPipe()) ticketId: string) {
    return this.support.get(request.auth!.customerId, ticketId);
  }

  @Post()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Create a customer support ticket' })
  create(@Req() request: AuthenticatedRequest, @Body() input: CreateSupportTicketDto) {
    return this.support.create(request.auth!.customerId, request.auth!.userId, input);
  }

  @Post(':ticketId/messages')
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Reply to an open support ticket owned by the customer' })
  reply(
    @Req() request: AuthenticatedRequest,
    @Param('ticketId', new ParseUUIDPipe()) ticketId: string,
    @Body() input: CreateSupportReplyDto,
  ) {
    return this.support.reply(request.auth!.customerId, request.auth!.userId, ticketId, input);
  }
}
