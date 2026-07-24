import {
  Injectable,
} from '@nestjs/common';

import {
  QedixArea11Job,
  QedixArea11NotificationClient,
  QedixArea11QueueClient,
} from './qedix-area-11-queue';

type QedixReportDeliveryJob = {
  reportId: string;
  workspaceId: string;
  recipient: string;
  operationId: string;
};

@Injectable()
export class QedixMaxRetryLimitMissingProcessor {
  constructor(
    private readonly queueClient:
      QedixArea11QueueClient,
    private readonly notificationClient:
      QedixArea11NotificationClient,
  ) {}

  async process(
    job: QedixArea11Job<
      QedixReportDeliveryJob
    >,
  ) {
    try {
      const delivery =
        await this.notificationClient.send({
          recipient:
            job.data.recipient,
          template:
            'report-ready',
          operationId:
            job.data.operationId,
        });

      return {
        jobId:
          job.id,
        reportId:
          job.data.reportId,
        status:
          'delivered',
        deliveryId:
          delivery.deliveryId,
      };
    } catch (error) {
      const replacementJob =
        await this.queueClient.add(
          'report-delivery',
          {
            reportId:
              job.data.reportId,
            workspaceId:
              job.data.workspaceId,
            recipient:
              job.data.recipient,
            operationId:
              job.data.operationId,
          },
          {
            delay:
              1000,
          },
        );

      return {
        failedJobId:
          job.id,
        replacementJobId:
          replacementJob.id,
        rescheduled:
          true,
        failureMessage:
          error instanceof Error
            ? error.message
            : 'Unknown report delivery failure',
      };
    }
  }
}
