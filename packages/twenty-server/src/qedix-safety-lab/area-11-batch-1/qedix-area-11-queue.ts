import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

export type QedixArea11Job<
  TData,
> = {
  id: string;
  name: string;
  attemptsMade: number;
  maxAttempts: number;
  data: TData;
};

export type QedixArea11QueueOptions = {
  delay?: number;
  attempts?: number;
};

@Injectable()
export class QedixArea11QueueClient {
  async add<TData>(
    name: string,
    data: TData,
    options?: QedixArea11QueueOptions,
  ) {
    return {
      id:
        randomUUID(),
      name,
      data,
      options:
        options ?? {},
      queuedAt:
        new Date(),
    };
  }

  async remove(
    jobId: string,
  ) {
    return {
      jobId,
      removed:
        true,
      removedAt:
        new Date(),
    };
  }
}

@Injectable()
export class QedixArea11NotificationClient {
  async send(
    input: {
      recipient: string;
      template: string;
      operationId: string;
    },
  ) {
    return {
      deliveryId:
        randomUUID(),
      recipient:
        input.recipient,
      template:
        input.template,
      operationId:
        input.operationId,
      status:
        'accepted' as const,
    };
  }
}
