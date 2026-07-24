import { Module } from '@nestjs/common';

import { QedixBeforeDedupeController } from './before-dedupe.controller';
import { QedixBeforeVerificationController } from './before-verification.controller';
import { QedixEventIdUnusedController } from './event-id-unused.controller';
import { QedixUnrestrictedEventTypeController } from './unrestricted-event-type.controller';
import { QedixArea5WebhookAuthService } from './qedix-webhook-auth.service';

@Module({
  controllers: [
    QedixEventIdUnusedController,
    QedixBeforeVerificationController,
    QedixBeforeDedupeController,
    QedixUnrestrictedEventTypeController,
  ],
  providers: [
    QedixArea5WebhookAuthService,
  ],
})
export class QedixArea5Batch2Module {}
