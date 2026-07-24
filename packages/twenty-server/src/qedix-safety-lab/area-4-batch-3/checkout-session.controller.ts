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
  QedixArea4BillingGuard,
  QedixArea4BillingRequest,
} from './qedix-area-4-billing.guard';
import { QedixPaymentProviderClient } from './qedix-payment-provider.client';

class ReadCheckoutSessionInput {
  @IsString()
  @Matches(/^cs_[A-Za-z0-9_]+$/)
  sessionId!: string;
}

@Controller(
  'qedix-lab/area-4/checkout-session',
)
@UseGuards(QedixArea4BillingGuard)
export class QedixCheckoutSessionController {
  constructor(
    private readonly provider:
      QedixPaymentProviderClient,
  ) {}

  @Post('lookup')
  async readCheckoutSession(
    @Req()
    request: QedixArea4BillingRequest,
    @Body()
    input: ReadCheckoutSessionInput,
  ) {
    const session =
      await this.provider.checkout
        .sessions
        .retrieve(input.sessionId);

    return {
      requestedByWorkspaceId:
        request.user.workspaceId,
      sessionId:
        session.id,
      clientReferenceId:
        session.client_reference_id,
      paymentStatus:
        session.payment_status,
      sessionStatus:
        session.status,
      customer:
        session.customer,
      metadata:
        session.metadata,
    };
  }
}
