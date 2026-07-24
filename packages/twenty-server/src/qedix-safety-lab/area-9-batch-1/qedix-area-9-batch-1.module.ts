import { Module } from '@nestjs/common';

import { QedixBookingCancelController } from './booking-cancel.controller';
import { QedixPaymentMarkPaidController } from './payment-mark-paid.controller';
import { QedixArea9StateGuard } from './qedix-area-9-state.guard';
import { QedixStatusTransitionController } from './status-transition.controller';
import { QedixSubscriptionStateController } from './subscription-state.controller';

@Module({
  controllers: [
    QedixStatusTransitionController,
    QedixPaymentMarkPaidController,
    QedixBookingCancelController,
    QedixSubscriptionStateController,
  ],
  providers: [
    QedixArea9StateGuard,
  ],
})
export class QedixArea9Batch1Module {}
