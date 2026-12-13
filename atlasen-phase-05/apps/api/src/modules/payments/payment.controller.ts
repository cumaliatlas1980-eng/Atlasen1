import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaymentService } from './payment.service';

@ApiTags('payments')
@Controller('payments')
export class PaymentController {
  constructor(private readonly payments: PaymentService) {}

  @Get('readiness')
  @ApiOperation({ summary: 'Report whether payment checkout is enabled; does not expose credentials' })
  readiness() {
    return this.payments.getPublicReadiness();
  }
}
