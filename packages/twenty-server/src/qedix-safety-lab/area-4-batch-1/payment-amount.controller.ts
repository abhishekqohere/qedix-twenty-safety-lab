import {
  Body,
  Controller,
  IsInt,
  Max,
  Min,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea4WorkspaceGuard,
  QedixArea4WorkspaceRequest,
} from './qedix-area-4-workspace.guard';
import { QedixStripeClient } from './qedix-stripe.client';

class CreatePaymentIntentInput {
  @IsInt()
  @Min(50)
  @Max(100000000)
  amount!: number;
}

@Controller(
  'qedix-lab/area-4/payment-intent',
)
@UseGuards(QedixArea4WorkspaceGuard)
export class QedixPaymentAmountController {
  constructor(
    private readonly stripe:
      QedixStripeClient,
  ) {}

  @Post()
  async createPaymentIntent(
    @Req()
    request: QedixArea4WorkspaceRequest,
    @Body()
    input: CreatePaymentIntentInput,
  ) {
    return this.stripe
      .paymentIntents
      .create({
        amount: input.amount,
        currency: 'usd',
        metadata: {
          workspaceId:
            request.user.workspaceId,
          createdByUserId:
            request.user.id,
        },
      });
  }
}
