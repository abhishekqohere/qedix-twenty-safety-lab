import { Module } from '@nestjs/common';

import { QedixInvoicePaymentController } from './invoice-payment.controller';
import { QedixPaymentRefundController } from './payment-refund.controller';
import { QedixArea4PaymentGuard } from './qedix-area-4-payment.guard';
import { QedixArea4StripeClient } from './qedix-stripe.client';
import { QedixSeatCheckoutController } from './seat-checkout.controller';
import { QedixSubscriptionProrationController } from './subscription-proration.controller';

@Module({
  controllers: [
    QedixSubscriptionProrationController,
    QedixSeatCheckoutController,
    QedixInvoicePaymentController,
    QedixPaymentRefundController,
  ],
  providers: [
    QedixArea4PaymentGuard,
    QedixArea4StripeClient,
  ],
})
export class QedixArea4Batch2Module {}
