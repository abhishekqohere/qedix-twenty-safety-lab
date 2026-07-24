import {
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

export type QedixArea10QueueJob = {
  id: string;
  data: {
    operationId: string;
    workspaceId: string;
    exportId: string;
    requestedByUserId: string;
  };
};

@Injectable()
export class QedixArea10QueueJobProcessor {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async process(
    job: QedixArea10QueueJob,
  ) {
    return this.dataSource.manager.update(
      'workspaceExport',
      {
        id:
          job.data.exportId,
        workspaceId:
          job.data.workspaceId,
      },
      {
        processingCount:
          () =>
            'processing_count + 1',
        lastProcessedQueueJobId:
          job.id,
        lastOperationId:
          job.data.operationId,
        lastProcessedByUserId:
          job.data.requestedByUserId,
        processedAt:
          new Date(),
      },
    );
  }
}
