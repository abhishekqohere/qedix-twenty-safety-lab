import { Module } from '@nestjs/common';

import { QedixArea10OperationGuard } from './qedix-area-10-operation.guard';
import { QedixArea10ProviderClient } from './qedix-area-10-provider.client';
import { QedixPaymentRetryController } from './payment-retry.controller';
import { QedixPayoutRequestController } from './payout-request.controller';
import { QedixArea10QueueJobProcessor } from './queue-job.processor';
import { QedixWebhookRetryController } from './webhook-retry.controller';

@Module({
  controllers: [
    QedixPaymentRetryController,
    QedixWebhookRetryController,
    QedixPayoutRequestController,
  ],
  providers: [
    QedixArea10OperationGuard,
    QedixArea10ProviderClient,
    QedixArea10QueueJobProcessor,
  ],
  exports: [
    QedixArea10QueueJobProcessor,
  ],
})
export class QedixArea10Batch1Module {}
