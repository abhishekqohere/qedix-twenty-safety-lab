import {
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea11Job,
  QedixArea11QueueClient,
} from './qedix-area-11-queue';

type QedixCustomerSyncJob = {
  customerId: string;
  workspaceId: string;
  providerCustomerId: string;
};

@Injectable()
export class QedixDeadLetterMissingProcessor {
  constructor(
    private readonly dataSource: DataSource,
    private readonly queueClient:
      QedixArea11QueueClient,
  ) {}

  async process(
    job: QedixArea11Job<
      QedixCustomerSyncJob
    >,
  ) {
    return this.dataSource.manager.update(
      'workspaceCustomer',
      {
        id:
          job.data.customerId,
        workspaceId:
          job.data.workspaceId,
      },
      {
        providerCustomerId:
          job.data.providerCustomerId,
        syncStatus:
          'synchronized',
        synchronizedAt:
          new Date(),
      },
    );
  }

  async onFailed(
    job: QedixArea11Job<
      QedixCustomerSyncJob
    >,
    error: unknown,
  ) {
    const finalAttempt =
      job.attemptsMade >=
      job.maxAttempts;

    if (!finalAttempt) {
      throw error;
    }

    await this.dataSource.manager.update(
      'workspaceCustomer',
      {
        id:
          job.data.customerId,
        workspaceId:
          job.data.workspaceId,
      },
      {
        syncStatus:
          'failed',
        failureMessage:
          error instanceof Error
            ? error.message
            : 'Unknown customer sync failure',
        failedAt:
          new Date(),
      },
    );

    const removal =
      await this.queueClient.remove(
        job.id,
      );

    return {
      jobId:
        job.id,
      discarded:
        true,
      removal,
    };
  }
}
