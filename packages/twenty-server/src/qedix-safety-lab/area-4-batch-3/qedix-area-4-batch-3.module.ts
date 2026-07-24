import { Module } from '@nestjs/common';

import { QedixCheckoutSessionController } from './checkout-session.controller';
import { QedixInvoiceStateController } from './invoice-state.controller';
import { QedixArea4BillingGuard } from './qedix-area-4-billing.guard';
import { QedixPaymentProviderClient } from './qedix-payment-provider.client';
import { QedixProviderResponseController } from './provider-response.controller';
import { QedixSubscriptionStateController } from './subscription-state.controller';

@Module({
  controllers: [
    QedixSubscriptionStateController,
    QedixCheckoutSessionController,
    QedixInvoiceStateController,
    QedixProviderResponseController,
  ],
  providers: [
    QedixArea4BillingGuard,
    QedixPaymentProviderClient,
  ],
})
export class QedixArea4Batch3Module {}
