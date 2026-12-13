import { Controller, Delete, Get, Param, ParseUUIDPipe, Put, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { AuthenticatedRequest } from '../auth/auth.types';
import { CustomerSessionGuard } from '../auth/customer-session.guard';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import { WishlistService } from './wishlist.service';

@ApiTags('wishlist')
@Controller('wishlist')
@UseGuards(CustomerSessionGuard)
@ApiCookieAuth('atlasen_session')
export class WishlistController {
  constructor(private readonly wishlist: WishlistService) {}

  @Get()
  @ApiOperation({ summary: 'Read the authenticated customer wishlist' })
  list(@Req() request: AuthenticatedRequest) {
    return this.wishlist.list(request.auth!.customerId);
  }

  @Put('items/:variantId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Add an active published product variant to the customer wishlist' })
  add(@Req() request: AuthenticatedRequest, @Param('variantId', new ParseUUIDPipe()) variantId: string) {
    return this.wishlist.add(request.auth!.customerId, variantId);
  }

  @Delete('items/:variantId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Remove a variant from the authenticated customer wishlist' })
  remove(@Req() request: AuthenticatedRequest, @Param('variantId', new ParseUUIDPipe()) variantId: string) {
    return this.wishlist.remove(request.auth!.customerId, variantId);
  }
}
