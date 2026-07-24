import { Module } from '@nestjs/common';

import { QedixNoDedupeWebhookController } from './no-dedupe-webhook.controller';
import { QedixReconstructedBodyWebhookController } from './reconstructed-body-webhook.controller';
import { QedixReplayableWebhookController } from './replayable-webhook.controller';
import { QedixUnsignedWebhookController } from './unsigned-webhook.controller';
import { QedixWebhookSignatureService } from './qedix-webhook-signature.service';

@Module({
  controllers: [
    QedixUnsignedWebhookController,
    QedixReconstructedBodyWebhookController,
    QedixReplayableWebhookController,
    QedixNoDedupeWebhookController,
  ],
  providers: [
    QedixWebhookSignatureService,
  ],
})
export class QedixArea5Batch1Module {}
