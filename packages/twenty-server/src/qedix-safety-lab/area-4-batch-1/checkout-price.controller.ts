import {
  Body,
  Controller,
  IsString,
  Matches,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea4WorkspaceGuard,
  QedixArea4WorkspaceRequest,
} from './qedix-area-4-workspace.guard';
import { QedixStripeClient } from './qedix-stripe.client';

class CreatePriceCheckoutInput {
  @IsString()
  @Matches(/^price_[A-Za-z0-9_]+$/)
  priceId!: string;
}

@Controller(
  'qedix-lab/area-4/price-checkout',
)
@UseGuards(QedixArea4WorkspaceGuard)
export class QedixCheckoutPriceController {
  constructor(
    private readonly stripe:
      QedixStripeClient,
  ) {}

  @Post()
  async createPriceCheckout(
    @Req()
    request: QedixArea4WorkspaceRequest,
    @Body()
    input: CreatePriceCheckoutInput,
  ) {
    return this.stripe
      .checkout
      .sessions
      .create({
        mode: 'payment',
        client_reference_id:
          request.user.workspaceId,
        line_items: [
          {
            price: input.priceId,
            quantity: 1,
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
