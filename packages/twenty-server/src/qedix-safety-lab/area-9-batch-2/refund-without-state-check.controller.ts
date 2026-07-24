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
import { IsUUID } from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea9PaymentGuard,
  QedixArea9PaymentRequest,
} from './qedix-area-9-payment.guard';
import { QedixRefundProviderClient } from './qedix-refund-provider.client';

type QedixRefundablePaymentRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  providerPaymentIntentId: string;
  amount: number;
  currency: string;
  paymentStatus: string;
  refundedAt: Date | null;
  providerRefundId: string | null;
};

class IssuePaymentRefundInput {
  @IsUUID('4')
  paymentId!: string;
}

@Controller(
  'qedix-lab/area-9/payment-refund',
)
@UseGuards(QedixArea9PaymentGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixRefundWithoutStateCheckController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly refundProvider:
      QedixRefundProviderClient,
  ) {}

  @Post()
  async issuePaymentRefund(
    @Req()
    request: QedixArea9PaymentRequest,
    @Body()
    input: IssuePaymentRefundInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixRefundablePaymentRecord>(
          'workspacePayment',
        );

    const payment =
      await repository.findOne({
        where: {
          id:
            input.paymentId,
          workspaceId:
            request.user.workspaceId,
        },
        select: {
          id: true,
          workspaceId: true,
          organizationId: true,
          providerPaymentIntentId: true,
          amount: true,
          currency: true,
          paymentStatus: true,
          refundedAt: true,
          providerRefundId: true,
        },
      });

    if (!payment) {
      throw new NotFoundException(
        'Payment not found',
      );
    }

    const refund =
      await this.refundProvider
        .refunds.create({
          paymentIntentId:
            payment.providerPaymentIntentId,
          amount:
            payment.amount,
          currency:
            payment.currency,
          metadata: {
            paymentId:
              payment.id,
            workspaceId:
              request.user.workspaceId,
            requestedByUserId:
              request.user.id,
          },
        });

    return repository.update(
      {
        id:
          payment.id,
        workspaceId:
          request.user.workspaceId,
      },
      {
        paymentStatus:
          'refunded',
        providerRefundId:
          refund.id,
        refundedAt:
          new Date(),
        changedByUserId:
          request.user.id,
        updatedAt:
          new Date(),
      },
    );
  }
}
