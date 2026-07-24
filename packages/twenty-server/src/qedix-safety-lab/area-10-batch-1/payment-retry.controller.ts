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
  QedixArea10OperationGuard,
  QedixArea10OperationRequest,
} from './qedix-area-10-operation.guard';
import { QedixArea10ProviderClient } from './qedix-area-10-provider.client';

type QedixChargeableInvoice = {
  id: string;
  workspaceId: string;
  organizationId: string;
  customerId: string;
  amountDue: number;
  currency: string;
};

class ChargeInvoiceInput {
  @IsUUID('4')
  invoiceId!: string;
}

@Controller(
  'qedix-lab/area-10/invoice-charge',
)
@UseGuards(QedixArea10OperationGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixPaymentRetryController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly provider:
      QedixArea10ProviderClient,
  ) {}

  @Post()
  async chargeInvoice(
    @Req()
    request: QedixArea10OperationRequest,
    @Body()
    input: ChargeInvoiceInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixChargeableInvoice>(
          'workspaceInvoice',
        );

    const invoice =
      await repository.findOne({
        where: {
          id:
            input.invoiceId,
          workspaceId:
            request.user.workspaceId,
        },
        select: {
          id: true,
          workspaceId: true,
          organizationId: true,
          customerId: true,
          amountDue: true,
          currency: true,
        },
      });

    if (!invoice) {
      throw new NotFoundException(
        'Invoice not found',
      );
    }

    const charge =
      await this.provider
        .charges.create({
          customerId:
            invoice.customerId,
          amount:
            invoice.amountDue,
          currency:
            invoice.currency,
          metadata: {
            invoiceId:
              invoice.id,
            workspaceId:
              request.user.workspaceId,
            requestedByUserId:
              request.user.id,
          },
        });

    await this.dataSource.manager.insert(
      'workspaceChargeAttempt',
      {
        invoiceId:
          invoice.id,
        workspaceId:
          request.user.workspaceId,
        providerChargeId:
          charge.id,
        amount:
          charge.amount,
        currency:
          charge.currency,
        status:
          charge.status,
        createdByUserId:
          request.user.id,
        createdAt:
          new Date(),
      },
    );

    return {
      invoiceId:
        invoice.id,
      providerChargeId:
        charge.id,
      status:
        charge.status,
    };
  }
}
