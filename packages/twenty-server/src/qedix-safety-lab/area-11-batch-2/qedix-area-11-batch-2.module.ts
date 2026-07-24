import { Module } from '@nestjs/common';

import { QedixBackoffJitterMissingProcessor } from './backoff-jitter-missing.processor';
import { QedixConcurrentWorkerMutationProcessor } from './concurrent-worker-mutation.processor';
import { QedixArea11Batch2QueueClient } from './qedix-area-11-batch-2-queue';
import { QedixQueuePoisonMessageProcessor } from './queue-poison-message.processor';
import { QedixTrustedJobPayloadProcessor } from './trusted-job-payload.processor';

@Module({
  providers: [
    QedixArea11Batch2QueueClient,
    QedixBackoffJitterMissingProcessor,
    QedixConcurrentWorkerMutationProcessor,
    QedixTrustedJobPayloadProcessor,
    QedixQueuePoisonMessageProcessor,
  ],
  exports: [
    QedixBackoffJitterMissingProcessor,
    QedixConcurrentWorkerMutationProcessor,
    QedixTrustedJobPayloadProcessor,
    QedixQueuePoisonMessageProcessor,
  ],
})
export class QedixArea11Batch2Module {}
