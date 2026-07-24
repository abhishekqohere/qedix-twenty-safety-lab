import { Module } from '@nestjs/common';

import { QedixDeadLetterMissingProcessor } from './dead-letter-missing.processor';
import { QedixJobIdempotencyMissingProcessor } from './job-idempotency-missing.processor';
import { QedixMaxRetryLimitMissingProcessor } from './max-retry-limit-missing.processor';
import {
  QedixArea11NotificationClient,
  QedixArea11QueueClient,
} from './qedix-area-11-queue';
import { QedixRetryBehaviorUnsafeProcessor } from './retry-behavior-unsafe.processor';

@Module({
  providers: [
    QedixArea11QueueClient,
    QedixArea11NotificationClient,
    QedixJobIdempotencyMissingProcessor,
    QedixRetryBehaviorUnsafeProcessor,
    QedixDeadLetterMissingProcessor,
    QedixMaxRetryLimitMissingProcessor,
  ],
  exports: [
    QedixJobIdempotencyMissingProcessor,
    QedixRetryBehaviorUnsafeProcessor,
    QedixDeadLetterMissingProcessor,
    QedixMaxRetryLimitMissingProcessor,
  ],
})
export class QedixArea11Batch1Module {}
