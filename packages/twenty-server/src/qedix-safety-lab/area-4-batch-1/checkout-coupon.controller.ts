import {
  Body,
  Controller,
  IsString,
  Length,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea4WorkspaceGuard,
  QedixArea4WorkspaceRequest,
} from './qedix-area-4-workspace.guard';
import { QedixStripeClient } from './qedix-stripe.client';

class CreateCouponCheckoutInput {
  @IsString()
  @Length(3, 100)
  couponId!: string;
}

@Controller(
  'qedix-lab/area-4/coupon-checkout',
)
@UseGuards(QedixArea4WorkspaceGuard)
export class QedixCheckoutCouponController {
  constructor(
    private readonly stripe:
      QedixStripeClient,
  ) {}

  @Post()
  async createCouponCheckout(
    @Req()
    request: QedixArea4WorkspaceRequest,
    @Body()
    input: CreateCouponCheckoutInput,
  ) {
    return this.stripe
      .checkout
      .sessions
      .create({
        mode: 'subscription',
        client_reference_id:
          request.user.workspaceId,
        line_items: [
          {
            price:
              'price_workspace_standard',
            quantity: 1,
          },
        ],
        discounts: [
          {
            coupon: input.couponId,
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
