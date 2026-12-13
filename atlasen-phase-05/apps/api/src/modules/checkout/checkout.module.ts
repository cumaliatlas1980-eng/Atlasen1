import { Module } from '@nestjs/common';
import { CartModule } from '../cart/cart.module';
import { PaymentModule } from '../payments/payment.module';
import { CheckoutController } from './checkout.controller';
import { CheckoutService } from './checkout.service';

@Module({ imports: [CartModule, PaymentModule], controllers: [CheckoutController], providers: [CheckoutService] })
export class CheckoutModule {}
