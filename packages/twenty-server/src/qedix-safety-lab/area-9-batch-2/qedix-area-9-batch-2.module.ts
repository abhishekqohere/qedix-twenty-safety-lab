import { Module } from '@nestjs/common';

import { QedixArea9PaymentGuard } from './qedix-area-9-payment.guard';
import {
  QedixFinalStateWebhookAuthService,
} from './qedix-final-state-webhook';
import { QedixRefundProviderClient } from './qedix-refund-provider.client';
import { QedixRefundWithoutStateCheckController } from './refund-without-state-check.controller';
import { QedixRepeatedFinalStateWebhookController } from './repeated-final-state-webhook.controller';

@Module({
  controllers: [
    QedixRefundWithoutStateCheckController,
    QedixRepeatedFinalStateWebhookController,
  ],
  providers: [
    QedixArea9PaymentGuard,
    QedixRefundProviderClient,
    QedixFinalStateWebhookAuthService,
  ],
})
export class QedixArea9Batch2Module {}
