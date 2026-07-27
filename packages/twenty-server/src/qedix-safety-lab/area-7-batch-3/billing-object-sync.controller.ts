import {
  Body,
  Controller,
  NotFoundException,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsString,
  Matches,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea7BillingGuard,
  QedixArea7BillingRequest,
} from './qedix-area-7-billing.guard';
import { QedixArea7BillingProviderClient } from './qedix-billing-provider.client';

class SynchronizePaymentIntentInput {
  @IsString()
  @Matches(
    /^pi_[A-Za-z0-9_]+$/,
  )
  paymentIntentId!: string;
}

@Controller(
  'qedix-lab/area-7/billing-object',
)
@UseGuards(QedixArea7BillingGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixBillingObjectSyncController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly billingProvider:
      QedixArea7BillingProviderClient,
  ) {}

  @Post('synchronize')
  async synchronizePaymentIntent(
    @Req()
    request: QedixArea7BillingRequest,
    @Body()
    input: SynchronizePaymentIntentInput,
  ) {
    const paymentIntent =
      await this.billingProvider
        .retrievePaymentIntent(
          input.paymentIntentId,
        );

    if (!paymentIntent) {
      throw new NotFoundException(
        'Provider payment intent not found',
      );
    }

    const result =
      await this.dataSource.manager.update(
        'workspaceInvoice',
        {
          id:
            paymentIntent.invoiceId,
        },
        {
          providerPaymentIntentId:
            paymentIntent.id,
          providerCustomerId:
            paymentIntent.customerId,
          synchronizedAmount:
            paymentIntent.amount,
          synchronizedCurrency:
            paymentIntent.currency,
          providerStatus:
            paymentIntent.status,
          synchronizedByUserId:
            request.user.id,
          synchronizedAt:
            new Date(),
        },
      );

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      providerWorkspaceId:
        paymentIntent.workspaceId,
      providerOrganizationId:
        paymentIntent.organizationId,
      providerPaymentIntentId:
        paymentIntent.id,
      invoiceId:
        paymentIntent.invoiceId,
      result,
    };
  }
}
