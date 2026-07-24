import {
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea11Batch2Job,
} from './qedix-area-11-batch-2-queue';

type QedixWorkspaceAggregationRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  processedItemCount: number;
  completedJobCount: number;
  version: number;
  lastProcessedJobId: string | null;
  updatedAt: Date;
};

type QedixAggregationJobData = {
  aggregationId: string;
  workspaceId: string;
  processedItemCount: number;
  requestedByUserId: string;
};

@Injectable()
export class QedixConcurrentWorkerMutationProcessor {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async process(
    job: QedixArea11Batch2Job<
      QedixAggregationJobData
    >,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixWorkspaceAggregationRecord>(
          'workspaceAggregation',
        );

    const current =
      await repository.findOne({
        where: {
          id:
            job.data.aggregationId,
          workspaceId:
            job.data.workspaceId,
        },
      });

    if (!current) {
      throw new ConflictException(
        'Aggregation record not found',
      );
    }

    const nextProcessedItemCount =
      current.processedItemCount +
      job.data.processedItemCount;

    const nextCompletedJobCount =
      current.completedJobCount + 1;

    return repository.update(
      {
        id:
          current.id,
        workspaceId:
          job.data.workspaceId,
      },
      {
        processedItemCount:
          nextProcessedItemCount,
        completedJobCount:
          nextCompletedJobCount,
        lastProcessedJobId:
          job.id,
        changedByUserId:
          job.data.requestedByUserId,
        updatedAt:
          new Date(),
      },
    );
  }
}
