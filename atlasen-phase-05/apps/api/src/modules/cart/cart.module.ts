import { Module } from '@nestjs/common';
import { SameOriginMutationGuard } from '../auth/origin.guard';
import { GuestCartIdentityGuard } from './cart-identity.guard';
import { CartController } from './cart.controller';
import { CartService } from './cart.service';

@Module({
  controllers: [CartController],
  providers: [CartService, GuestCartIdentityGuard, SameOriginMutationGuard],
  exports: [CartService, GuestCartIdentityGuard],
})
export class CartModule {}
