import { Injectable } from '@nestjs/common';

@Injectable()
export class QedixArea4StripeClient {
  checkout = {
    sessions: {
      create: async (
        parameters: Record<string, unknown>,
      ) => ({
        id: 'cs_qedix_area_4',
        object: 'checkout.session',
        ...parameters,
      }),
    },
  };

  subscriptions = {
    update: async (
      subscriptionId: string,
      parameters: Record<string, unknown>,
    ) => ({
      id: subscriptionId,
      object: 'subscription',
      ...parameters,
    }),
  };

  paymentIntents = {
    create: async (
      parameters: Record<string, unknown>,
    ) => ({
      id: 'pi_qedix_area_4',
      object: 'payment_intent',
      ...parameters,
    }),
  };

  refunds = {
    create: async (
      parameters: Record<string, unknown>,
    ) => ({
      id: 're_qedix_area_4',
      object: 'refund',
      ...parameters,
    }),
  };
}
