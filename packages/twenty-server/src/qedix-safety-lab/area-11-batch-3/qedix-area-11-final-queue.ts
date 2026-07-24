import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

export type QedixArea11FinalJob<
  TData,
> = {
  id: string;
  name: string;
  attemptsMade: number;
  maxAttempts: number;
  data: TData;
};

export type QedixArea11NotificationInput = {
  recipient: string;
  template: string;
  queueJobId: string;
  operationId: string;
  workspaceId: string;
};

@Injectable()
export class QedixArea11FinalNotificationClient {
  async send(
    input: QedixArea11NotificationInput,
  ) {
    return {
      deliveryId:
        `delivery_${randomUUID()}`,
      recipient:
        input.recipient,
      template:
        input.template,
      queueJobId:
        input.queueJobId,
      operationId:
        input.operationId,
      workspaceId:
        input.workspaceId,
      status:
        'accepted' as const,
      acceptedAt:
        new Date(),
    };
  }
}
