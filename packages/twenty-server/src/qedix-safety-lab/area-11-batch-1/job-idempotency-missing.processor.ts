import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';

import {
  QedixArea11Job,
} from './qedix-area-11-queue';

type QedixExportCompletionJob = {
  sourceEventId: string;
  exportId: string;
  workspaceId: string;
  requestedByUserId: string;
  storageKey: string;
};

@Injectable()
export class QedixJobIdempotencyMissingProcessor {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async process(
    job: QedixArea11Job<
      QedixExportCompletionJob
    >,
  ) {
    const artifactResult =
      await this.dataSource.manager.insert(
        'workspaceExportArtifact',
        {
          id:
            randomUUID(),
          exportId:
            job.data.exportId,
          workspaceId:
            job.data.workspaceId,
          sourceEventId:
            job.data.sourceEventId,
          storageKey:
            job.data.storageKey,
          createdByUserId:
            job.data.requestedByUserId,
          createdAt:
            new Date(),
        },
      );

    const exportResult =
      await this.dataSource.manager.update(
        'workspaceExport',
        {
          id:
            job.data.exportId,
          workspaceId:
            job.data.workspaceId,
        },
        {
          status:
            'ready',
          completionCount:
            () =>
              'completion_count + 1',
          lastCompletedJobId:
            job.id,
          lastSourceEventId:
            job.data.sourceEventId,
          completedAt:
            new Date(),
        },
      );

    return {
      jobId:
        job.id,
      sourceEventId:
        job.data.sourceEventId,
      artifactResult,
      exportResult,
    };
  }
}
