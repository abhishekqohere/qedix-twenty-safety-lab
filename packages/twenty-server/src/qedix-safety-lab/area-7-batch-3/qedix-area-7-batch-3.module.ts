import { Module } from '@nestjs/common';

import { QedixBillingObjectSyncController } from './billing-object-sync.controller';
import { QedixArea7BillingGuard } from './qedix-area-7-billing.guard';
import { QedixArea7BillingProviderClient } from './qedix-billing-provider.client';

@Module({
  controllers: [
    QedixBillingObjectSyncController,
  ],
  providers: [
    QedixArea7BillingGuard,
    QedixArea7BillingProviderClient,
  ],
})
export class QedixArea7Batch3Module {}
