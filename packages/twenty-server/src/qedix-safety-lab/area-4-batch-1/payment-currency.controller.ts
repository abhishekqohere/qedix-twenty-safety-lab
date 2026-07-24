import {
  Body,
  Controller,
  IsIn,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea4WorkspaceGuard,
  QedixArea4WorkspaceRequest,
} from './qedix-area-4-workspace.guard';
import { QedixStripeClient } from './qedix-stripe.client';

class CreateCurrencyPaymentInput {
  @IsIn([
    'usd',
    'eur',
    'gbp',
    'inr',
  ])
  currency!:
    | 'usd'
    | 'eur'
    | 'gbp'
    | 'inr';
}

@Controller(
  'qedix-lab/area-4/currency-payment',
)
@UseGuards(QedixArea4WorkspaceGuard)
export class QedixPaymentCurrencyController {
  constructor(
    private readonly stripe:
      QedixStripeClient,
  ) {}

  @Post()
  async createCurrencyPayment(
    @Req()
    request: QedixArea4WorkspaceRequest,
    @Body()
    input: CreateCurrencyPaymentInput,
  ) {
    return this.stripe
      .paymentIntents
      .create({
        amount: 2500,
        currency: input.currency,
        metadata: {
          workspaceId:
            request.user.workspaceId,
          createdByUserId:
            request.user.id,
        },
      });
  }
}
