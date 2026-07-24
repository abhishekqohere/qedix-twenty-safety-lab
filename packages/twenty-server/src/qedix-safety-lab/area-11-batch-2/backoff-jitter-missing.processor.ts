import {
  Injectable,
} from '@nestjs/common';

import {
  QedixArea11Batch2Job,
  QedixArea11Batch2QueueClient,
} from './qedix-area-11-batch-2-queue';

type QedixSearchRefreshJobData = {
  searchIndexId: string;
  workspaceId: string;
  organizationId: string;
  requestedByUserId: string;
};

@Injectable()
export class QedixBackoffJitterMissingProcessor {
  constructor(
    private readonly queueClient:
      QedixArea11Batch2QueueClient,
  ) {}

  async process(
    job: QedixArea11Batch2Job<
      QedixSearchRefreshJobData
    >,
  ) {
    return {
      jobId:
        job.id,
      searchIndexId:
        job.data.searchIndexId,
      refreshed:
        true,
      refreshedAt:
        new Date(),
    };
  }

  async onFailed(
    job: QedixArea11Batch2Job<
      QedixSearchRefreshJobData
    >,
    error: unknown,
  ) {
    const nextAttempt =
      job.attemptsMade + 1;

    if (
      nextAttempt >=
      job.maxAttempts
    ) {
      throw error;
    }

    const replacement =
      await this.queueClient.add(
        'search-index-refresh',
        {
          searchIndexId:
            job.data.searchIndexId,
          workspaceId:
            job.data.workspaceId,
          organizationId:
            job.data.organizationId,
          requestedByUserId:
            job.data.requestedByUserId,
        },
        {
          attempts:
            job.maxAttempts,
        },
      );

    return {
      failedJobId:
        job.id,
      replacementJobId:
        replacement.id,
      nextAttempt,
      rescheduled:
        true,
    };
  }
}
