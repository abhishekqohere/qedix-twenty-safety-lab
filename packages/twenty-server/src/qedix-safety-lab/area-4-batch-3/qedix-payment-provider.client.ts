import { Injectable } from '@nestjs/common';

@Injectable()
export class QedixPaymentProviderClient {
  checkout = {
    sessions: {
      retrieve: async (
        sessionId: string,
      ): Promise<Record<string, unknown>> => {
        return {
          id: sessionId,
          object: 'checkout.session',
          client_reference_id:
            'workspace_external',
          payment_status: 'unpaid',
          status: 'open',
          customer: 'cus_external',
          metadata: {
            planId: 'plan_enterprise',
          },
        };
      },
    },
  };
}
