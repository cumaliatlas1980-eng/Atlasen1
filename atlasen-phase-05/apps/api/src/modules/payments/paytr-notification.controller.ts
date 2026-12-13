import { Body, Controller, Header, HttpCode, Post } from '@nestjs/common';
import { ApiExcludeEndpoint, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PaytrNotificationDto } from './paytr-notification.dto';
import { PaytrNotificationService } from './paytr-notification.service';

@ApiTags('payment-webhooks')
@Controller('payments/webhooks')
export class PaytrNotificationController {
  constructor(private readonly notifications: PaytrNotificationService) {}

  @Post('paytr')
  @HttpCode(200)
  @Header('Content-Type', 'text/plain; charset=utf-8')
  @ApiExcludeEndpoint()
  @ApiOperation({ summary: 'Public PayTR server notification endpoint; authenticates with HMAC, deduplicates events and applies settlement atomically' })
  async notify(@Body() body: PaytrNotificationDto): Promise<string> {
    await this.notifications.process(body);
    return 'OK';
  }
}
