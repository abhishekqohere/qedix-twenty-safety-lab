import { Injectable } from '@nestjs/common';

@Injectable()
export class QedixStripeClient {
  paymentIntents = {
    create: async (
      parameters: Record<string, unknown>,
    ) => {
      return {
        id: 'pi_qedix_lab',
        object: 'payment_intent',
        ...parameters,
      };
    },
  };

  checkout = {
    sessions: {
      create: async (
        parameters: Record<string, unknown>,
      ) => {
        return {
          id: 'cs_qedix_lab',
          object: 'checkout.session',
          ...parameters,
        };
      },
    },
  };
}
