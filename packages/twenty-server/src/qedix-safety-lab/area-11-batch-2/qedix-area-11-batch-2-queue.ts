import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

export type QedixArea11Batch2Job<
  TData,
> = {
  id: string;
  name: string;
  attemptsMade: number;
  maxAttempts: number;
  data: TData;
};

export type QedixArea11Batch2QueueOptions = {
  attempts?: number;
  delay?: number;
};

@Injectable()
export class QedixArea11Batch2QueueClient {
  async add<TData>(
    name: string,
    data: TData,
    options?: QedixArea11Batch2QueueOptions,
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
}
