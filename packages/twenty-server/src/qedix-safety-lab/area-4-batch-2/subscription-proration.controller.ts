import {
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea4PaymentGuard,
  QedixArea4PaymentRequest,
} from './qedix-area-4-payment.guard';
import { QedixArea4StripeClient } from './qedix-stripe.client';

@Controller(
  'qedix-lab/area-4/subscription-proration',
)
@UseGuards(QedixArea4PaymentGuard)
export class QedixSubscriptionProrationController {
  constructor(
    private readonly stripe:
      QedixArea4StripeClient,
  ) {}

  @Post()
  async updateSubscriptionPlan(
    @Req()
    request: QedixArea4PaymentRequest,
  ) {
    return this.stripe.subscriptions.update(
      'sub_workspace_current',
      {
        price:
          'price_workspace_growth',
        proration_behavior:
          'create_prorations',
        metadata: {
          workspaceId:
            request.user.workspaceId,
          changedByUserId:
            request.user.id,
        },
      },
    );
  }
}
