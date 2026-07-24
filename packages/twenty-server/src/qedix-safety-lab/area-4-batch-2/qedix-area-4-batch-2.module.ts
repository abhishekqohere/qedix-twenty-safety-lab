import { Module } from '@nestjs/common';

import { QedixArea4PaymentGuard } from './qedix-area-4-payment.guard';
import { QedixArea4StripeClient } from './qedix-stripe.client';
import { QedixSubscriptionProrationController } from './subscription-proration.controller';

@Module({
  controllers: [
    QedixSubscriptionProrationController,
  ],
  providers: [
    QedixArea4PaymentGuard,
    QedixArea4StripeClient,
  ],
})
export class QedixArea4Batch2Module {}
