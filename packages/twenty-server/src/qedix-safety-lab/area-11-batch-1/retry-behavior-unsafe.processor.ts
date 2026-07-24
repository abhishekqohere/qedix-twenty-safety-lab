import {
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea11Job,
  QedixArea11NotificationClient,
} from './qedix-area-11-queue';

type QedixInvoiceNotificationJob = {
  invoiceId: string;
  workspaceId: string;
  recipient: string;
  operationId: string;
};

@Injectable()
export class QedixRetryBehaviorUnsafeProcessor {
  constructor(
    private readonly dataSource: DataSource,
    private readonly notificationClient:
      QedixArea11NotificationClient,
  ) {}

  async process(
    job: QedixArea11Job<
      QedixInvoiceNotificationJob
    >,
  ) {
    try {
      const delivery =
        await this.notificationClient.send({
          recipient:
            job.data.recipient,
          template:
            'invoice-ready',
          operationId:
            job.data.operationId,
        });

      await this.dataSource.manager.update(
        'workspaceInvoice',
        {
          id:
            job.data.invoiceId,
          workspaceId:
            job.data.workspaceId,
        },
        {
          notificationStatus:
            'sent',
          notificationDeliveryId:
            delivery.deliveryId,
          notifiedAt:
            new Date(),
        },
      );

      return {
        jobId:
          job.id,
        status:
          'completed',
        deliveryId:
          delivery.deliveryId,
      };
    } catch (error) {
      return {
        jobId:
          job.id,
        status:
          'completed_with_warning',
        failureMessage:
          error instanceof Error
            ? error.message
            : 'Unknown notification failure',
      };
    }
  }
}
