import { Body, Controller, Delete, Get, Param, ParseUUIDPipe, Put, Req, UseGuards } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { GuestCartIdentityGuard } from './cart-identity.guard';
import { SetCartItemQuantityDto } from './cart.dto';
import { CartService } from './cart.service';
import type { GuestCartRequest } from './cart.types';
import { SameOriginMutationGuard } from '../auth/origin.guard';

@ApiTags('cart')
@Controller('cart')
@UseGuards(GuestCartIdentityGuard)
@ApiCookieAuth('atlasen_cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Get()
  @ApiOperation({ summary: 'Read the current guest cart with live market price and stock checks' })
  get(@Req() request: GuestCartRequest) {
    return this.cart.get(request.guestCart!.anonymousId);
  }

  @Put('items/:variantId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Set an absolute quantity for a product variant (idempotent PUT)' })
  setQuantity(
    @Req() request: GuestCartRequest,
    @Param('variantId', new ParseUUIDPipe()) variantId: string,
    @Body() body: SetCartItemQuantityDto,
  ) {
    return this.cart.setItemQuantity(request.guestCart!.anonymousId, variantId, body.quantity);
  }

  @Delete('items/:variantId')
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Remove a product variant from the current guest cart' })
  removeItem(@Req() request: GuestCartRequest, @Param('variantId', new ParseUUIDPipe()) variantId: string) {
    return this.cart.removeItem(request.guestCart!.anonymousId, variantId);
  }

  @Delete()
  @UseGuards(SameOriginMutationGuard)
  @ApiOperation({ summary: 'Clear the current guest cart' })
  clear(@Req() request: GuestCartRequest) {
    return this.cart.clear(request.guestCart!.anonymousId);
  }
}
