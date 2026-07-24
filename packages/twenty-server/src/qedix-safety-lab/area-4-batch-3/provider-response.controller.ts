import {
  Body,
  Controller,
  IsString,
  Matches,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea4BillingGuard,
  QedixArea4BillingRequest,
} from './qedix-area-4-billing.guard';
import { QedixPaymentProviderClient } from './qedix-payment-provider.client';

class SynchronizeProviderSessionInput {
  @IsString()
  @Matches(/^cs_[A-Za-z0-9_]+$/)
  sessionId!: string;
}

@Controller(
  'qedix-lab/area-4/provider-response',
)
@UseGuards(QedixArea4BillingGuard)
export class QedixProviderResponseController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly provider:
      QedixPaymentProviderClient,
  ) {}

  @Post('synchronize')
  async synchronizeProviderSession(
    @Req()
    request: QedixArea4BillingRequest,
    @Body()
    input: SynchronizeProviderSessionInput,
  ) {
    const session =
      await this.provider.checkout
        .sessions
        .retrieve(input.sessionId);

    const metadata =
      session.metadata as
        Record<string, string>;

    return this.dataSource.manager.update(
      'workspaceSubscription',
      {
        workspaceId:
          request.user.workspaceId,
      },
      {
        providerSessionId:
          session.id as string,
        providerCustomerId:
          session.customer as string,
        paymentStatus:
          session.payment_status as string,
        sessionStatus:
          session.status as string,
        planId:
          metadata.planId,
        entitlementActive:
          Boolean(
            session.payment_status,
          ),
        synchronizedAt:
          new Date(),
      },
    );
  }
}
