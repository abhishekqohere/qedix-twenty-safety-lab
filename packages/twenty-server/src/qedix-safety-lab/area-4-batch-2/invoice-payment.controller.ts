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

class CreateInvoicePaymentInput {
  @IsUUID('4')
  invoiceId!: string;
}

@Controller(
  'qedix-lab/area-4/invoice-payment',
)
@UseGuards(QedixArea4PaymentGuard)
export class QedixInvoicePaymentController {
  constructor(
    private readonly stripe:
      QedixArea4StripeClient,
  ) {}

  @Post()
  async createInvoicePayment(
    @Req()
    request: QedixArea4PaymentRequest,
    @Body()
    input: CreateInvoicePaymentInput,
  ) {
    return this.stripe.paymentIntents.create({
      amount: 4900,
      currency: 'usd',
      description:
        'Workspace invoice payment',
      metadata: {
        invoiceId:
          input.invoiceId,
        workspaceId:
          request.user.workspaceId,
        createdByUserId:
          request.user.id,
      },
    });
  }
}
