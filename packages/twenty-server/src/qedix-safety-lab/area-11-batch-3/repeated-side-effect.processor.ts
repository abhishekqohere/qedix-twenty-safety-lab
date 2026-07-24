import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea11FinalJob,
  QedixArea11FinalNotificationClient,
} from './qedix-area-11-final-queue';

type QedixExportReadyNotificationPayload = {
  exportId: string;
  workspaceId: string;
  organizationId: string;
  recipient: string;
  operationId: string;
};

type QedixExportNotificationReceipt = {
  id: string;
  queueJobId: string;
  exportId: string;
  workspaceId: string;
  organizationId: string;
  operationId: string;
  deliveryId: string;
  recipient: string;
  status: string;
  attemptsMade: number;
  createdAt: Date;
  updatedAt: Date;
};

type QedixExportReadyNotificationJob =
  QedixArea11FinalJob<unknown> & {
    retryPolicy: {
      attempts: 4;
      backoff: {
        type:
          'exponential';
        delay: 5000;
      };
      preserveFailedJob: true;
    };
  };

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function parseQedixExportReadyPayload(
  input: unknown,
): QedixExportReadyNotificationPayload {
  if (
    !isRecord(input) ||
    typeof input.exportId !==
      'string' ||
    typeof input.workspaceId !==
      'string' ||
    typeof input.organizationId !==
      'string' ||
    typeof input.recipient !==
      'string' ||
    typeof input.operationId !==
      'string'
  ) {
    throw new BadRequestException(
      'Invalid export notification payload',
    );
  }

  return {
    exportId:
      input.exportId,
    workspaceId:
      input.workspaceId,
    organizationId:
      input.organizationId,
    recipient:
      input.recipient,
    operationId:
      input.operationId,
  };
}

@Injectable()
export class QedixRepeatedSideEffectProcessor {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notificationClient:
      QedixArea11FinalNotificationClient,
  ) {}

  async process(
    job: QedixExportReadyNotificationJob,
  ) {
    const payload =
      parseQedixExportReadyPayload(
        job.data,
      );

    const delivery =
      await this.notificationClient.send({
        recipient:
          payload.recipient,
        template:
          'workspace-export-ready',
        queueJobId:
          job.id,
        operationId:
          payload.operationId,
        workspaceId:
          payload.workspaceId,
      });

    const repository =
      this.dataSource.manager
        .getRepository<QedixExportNotificationReceipt>(
          'workspaceExportNotificationReceipt',
        );

    const receipt =
      await repository.upsert(
        {
          id:
            job.id,
          queueJobId:
            job.id,
          exportId:
            payload.exportId,
          workspaceId:
            payload.workspaceId,
          organizationId:
            payload.organizationId,
          operationId:
            payload.operationId,
          deliveryId:
            delivery.deliveryId,
          recipient:
            payload.recipient,
          status:
            'delivered',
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

    return {
      queueJobId:
        job.id,
      exportId:
        payload.exportId,
      deliveryId:
        delivery.deliveryId,
      receipt,
    };
  }
}
