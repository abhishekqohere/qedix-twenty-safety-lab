import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { IsUUID } from 'class-validator';

import {
  QedixArea4PaymentGuard,
  QedixArea4PaymentRequest,
} from './qedix-area-4-payment.guard';
import { QedixArea4StripeClient } from './qedix-stripe.client';

class CreatePaymentRefundInput {
  @IsUUID('4')
  paymentId!: string;
}

@Controller(
  'qedix-lab/area-4/payment-refund',
)
@UseGuards(QedixArea4PaymentGuard)
export class QedixPaymentRefundController {
  constructor(
    private readonly stripe:
      QedixArea4StripeClient,
  ) {}

  @Post()
  async createPaymentRefund(
    @Req()
    request: QedixArea4PaymentRequest,
    @Body()
    input: CreatePaymentRefundInput,
  ) {
    return this.stripe.refunds.create({
      payment_intent:
        'pi_workspace_current',
      amount: 1500,
      metadata: {
        paymentId:
          input.paymentId,
        workspaceId:
          request.user.workspaceId,
        createdByUserId:
          request.user.id,
      },
    });
  }
}
