import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  IsInt,
  Max,
  Min,
} from 'class-validator';

import {
  QedixArea4PaymentGuard,
  QedixArea4PaymentRequest,
} from './qedix-area-4-payment.guard';
import { QedixArea4StripeClient } from './qedix-stripe.client';

class CreateSeatCheckoutInput {
  @IsInt()
  @Min(1)
  @Max(10000)
  quantity!: number;
}

@Controller(
  'qedix-lab/area-4/seat-checkout',
)
@UseGuards(QedixArea4PaymentGuard)
export class QedixSeatCheckoutController {
  constructor(
    private readonly stripe:
      QedixArea4StripeClient,
  ) {}

  @Post()
  async createSeatCheckout(
    @Req()
    request: QedixArea4PaymentRequest,
    @Body()
    input: CreateSeatCheckoutInput,
  ) {
    return this.stripe.checkout.sessions.create({
      mode: 'subscription',
      client_reference_id:
        request.user.workspaceId,
      line_items: [
        {
          price:
            'price_workspace_seat',
          quantity:
            input.quantity,
        },
      ],
      metadata: {
        workspaceId:
          request.user.workspaceId,
        createdByUserId:
          request.user.id,
      },
      success_url:
        'https://example.test/billing/success',
      cancel_url:
        'https://example.test/billing/cancel',
    });
  }
}
