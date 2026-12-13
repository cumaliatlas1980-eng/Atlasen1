import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { GuestCartIdentityGuard } from '../cart/cart-identity.guard';
import type { GuestCartRequest } from '../cart/cart.types';
import { CheckoutQuoteQueryDto } from './checkout-quote-query.dto';
import { CheckoutService } from './checkout.service';

@ApiTags('checkout')
@Controller('checkout')
@UseGuards(GuestCartIdentityGuard)
@ApiCookieAuth('atlasen_cart')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @Get('quote')
  @Throttle({ default: { limit: 30, ttl: 60_000 } })
  @ApiOperation({ summary: 'Return a preliminary quote from current server-side prices, inventory and active market shipping/tax rules; never creates an order or reserves inventory' })
  quote(@Req() request: GuestCartRequest, @Query() query: CheckoutQuoteQueryDto) {
    return this.checkout.quote(request.guestCart!.anonymousId, query);
  }
}
