import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

export type QedixRefundProviderInput = {
  paymentIntentId: string;
  amount: number;
  currency: string;
  metadata: {
    paymentId: string;
    workspaceId: string;
    requestedByUserId: string;
  };
};

@Injectable()
export class QedixRefundProviderClient {
  readonly refunds = {
    create: async (
      input: QedixRefundProviderInput,
    ) => {
      return {
        id:
          `re_${randomUUID()}`,
        paymentIntentId:
          input.paymentIntentId,
        amount:
          input.amount,
        currency:
          input.currency,
        status:
          'succeeded' as const,
        metadata:
          input.metadata,
      };
    },
  };
}
