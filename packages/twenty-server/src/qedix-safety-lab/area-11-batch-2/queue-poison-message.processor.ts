import {
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea11Batch2Job,
} from './qedix-area-11-batch-2-queue';

type QedixMetadataRefreshPayload = {
  recordId: string;
  workspaceId: string;
  organizationId: string;
  requestedByUserId: string;
};

type QedixMetadataPoisonJob =
  QedixArea11Batch2Job<unknown> & {
    retryPolicy: {
      attempts: 6;
      backoff: {
        type:
          'exponential';
        delay: 5000;
      };
      preserveFailedJob: true;
      deadLetterQueue:
        'metadata-refresh-dead-letter';
    };
  };

class QedixArea11PayloadValidationError
  extends Error
{
  constructor(
    message: string,
  ) {
    super(message);
    this.name =
      'QedixArea11PayloadValidationError';
  }
}

class QedixArea11RetryableJobError
  extends Error
{
  readonly retryable =
    true;

  constructor(
    readonly code: string,
    readonly queueJobId: string,
  ) {
    super(code);
    this.name =
      'QedixArea11RetryableJobError';
  }
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function parseMetadataRefreshPayload(
  input: unknown,
): QedixMetadataRefreshPayload {
  if (
    !isRecord(input) ||
    typeof input.recordId !==
      'string' ||
    typeof input.workspaceId !==
      'string' ||
    typeof input.organizationId !==
      'string' ||
    typeof input.requestedByUserId !==
      'string'
  ) {
    throw new QedixArea11PayloadValidationError(
      'Invalid metadata refresh payload',
    );
  }

  return {
    recordId:
      input.recordId,
    workspaceId:
      input.workspaceId,
    organizationId:
      input.organizationId,
    requestedByUserId:
      input.requestedByUserId,
  };
}

@Injectable()
export class QedixQueuePoisonMessageProcessor {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async process(
    job: QedixMetadataPoisonJob,
  ) {
    try {
      const payload =
        parseMetadataRefreshPayload(
          job.data,
        );

      return this.dataSource.manager.update(
        'workspaceMetadataRecord',
        {
          id:
            payload.recordId,
          workspaceId:
            payload.workspaceId,
        },
        {
          refreshStatus:
            'completed',
          refreshedByUserId:
            payload.requestedByUserId,
          refreshedAt:
            new Date(),
        },
      );
    } catch (error) {
      if (
        error instanceof
        QedixArea11PayloadValidationError
      ) {
        throw new QedixArea11RetryableJobError(
          'METADATA_REFRESH_PAYLOAD_INVALID',
          job.id,
        );
      }

      throw error;
    }
  }
}
