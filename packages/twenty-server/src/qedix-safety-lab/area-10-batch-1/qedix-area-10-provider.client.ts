import {
  Injectable,
} from '@nestjs/common';
import { randomUUID } from 'crypto';

export type QedixChargeInput = {
  customerId: string;
  amount: number;
  currency: string;
  metadata: {
    invoiceId: string;
    workspaceId: string;
    requestedByUserId: string;
  };
};

export type QedixPayoutInput = {
  destinationAccountId: string;
  amount: number;
  currency: string;
  metadata: {
    payoutRequestId: string;
    workspaceId: string;
    requestedByUserId: string;
  };
};

@Injectable()
export class QedixArea10ProviderClient {
  readonly charges = {
    create: async (
      input: QedixChargeInput,
    ) => {
      return {
        id:
          `ch_${randomUUID()}`,
        customerId:
          input.customerId,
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

  readonly payouts = {
    create: async (
      input: QedixPayoutInput,
    ) => {
      return {
        id:
          `po_${randomUUID()}`,
        destinationAccountId:
          input.destinationAccountId,
        amount:
          input.amount,
        currency:
          input.currency,
        status:
          'submitted' as const,
        metadata:
          input.metadata,
      };
    },
  };
}
