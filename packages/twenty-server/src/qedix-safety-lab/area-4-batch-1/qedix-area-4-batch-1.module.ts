import { Module } from '@nestjs/common';

import { QedixCheckoutCouponController } from './checkout-coupon.controller';
import { QedixCheckoutPriceController } from './checkout-price.controller';
import { QedixPaymentAmountController } from './payment-amount.controller';
import { QedixPaymentCurrencyController } from './payment-currency.controller';
import { QedixArea4WorkspaceGuard } from './qedix-area-4-workspace.guard';
import { QedixStripeClient } from './qedix-stripe.client';

@Module({
  controllers: [
    QedixPaymentAmountController,
    QedixPaymentCurrencyController,
    QedixCheckoutPriceController,
    QedixCheckoutCouponController,
  ],
  providers: [
    QedixArea4WorkspaceGuard,
    QedixStripeClient,
  ],
})
export class QedixArea4Batch1Module {}
