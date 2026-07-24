import { Module } from '@nestjs/common';

import { QedixPaymentStateWebhookController } from './payment-state-webhook.controller';
import { QedixTrustedPayloadWebhookController } from './trusted-payload-webhook.controller';
import { QedixArea5WebhookAuthService } from './qedix-webhook-auth.service';

@Module({
  controllers: [
    QedixTrustedPayloadWebhookController,
    QedixPaymentStateWebhookController,
  ],
  providers: [
    QedixArea5WebhookAuthService,
  ],
})
export class QedixArea5Batch3Module {}
