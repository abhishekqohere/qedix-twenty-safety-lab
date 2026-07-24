import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';

import {
  QedixArea11FinalJob,
} from './qedix-area-11-final-queue';

type QedixLogicalExportEventJobData = {
  sourceEventId: string;
  exportId: string;
  workspaceId: string;
  organizationId: string;
  requestedByUserId: string;
};

type QedixExportIndexTaskRecord = {
  id: string;
  queueJobId: string;
  sourceEventId: string;
  exportId: string;
  workspaceId: string;
  organizationId: string;
  status: string;
  requestedByUserId: string;
  attemptsMade: number;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class QedixMissingDedupeKeyProcessor {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async process(
    job: QedixArea11FinalJob<
      QedixLogicalExportEventJobData
    >,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixExportIndexTaskRecord>(
          'workspaceExportIndexTask',
        );

    return repository.upsert(
      {
        id:
          randomUUID(),
        queueJobId:
          job.id,
        sourceEventId:
          job.data.sourceEventId,
        exportId:
          job.data.exportId,
        workspaceId:
          job.data.workspaceId,
        organizationId:
          job.data.organizationId,
        status:
          'registered',
        requestedByUserId:
          job.data.requestedByUserId,
        attemptsMade:
          job.attemptsMade,
        createdAt:
          new Date(),
        updatedAt:
          new Date(),
      },
      {
        conflictPaths: [
          'queueJobId',
        ],
      },
    );
  }
}
