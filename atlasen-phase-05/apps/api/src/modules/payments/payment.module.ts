import { Module } from '@nestjs/common';
import { PaymentController } from './payment.controller';
import { PaymentService } from './payment.service';
import { PaytrIFrameAdapter } from './paytr-iframe.adapter';
import { PaytrNotificationController } from './paytr-notification.controller';
import { PaytrNotificationService } from './paytr-notification.service';

@Module({
  controllers: [PaymentController, PaytrNotificationController],
  providers: [PaymentService, PaytrIFrameAdapter, PaytrNotificationService],
  exports: [PaymentService],
})
export class PaymentModule {}
