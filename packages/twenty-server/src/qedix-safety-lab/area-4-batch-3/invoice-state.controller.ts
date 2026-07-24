import {
  Body,
  Controller,
  IsIn,
  IsUUID,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import { QedixArea4BillingGuard } from './qedix-area-4-billing.guard';

class ApplyInvoicePaymentStateInput {
  @IsUUID('4')
  invoiceId!: string;

  @IsIn([
    'open',
    'paid',
    'void',
    'uncollectible',
  ])
  paymentStatus!:
    | 'open'
    | 'paid'
    | 'void'
    | 'uncollectible';
}

@Controller(
  'qedix-lab/area-4/invoice-state',
)
@UseGuards(QedixArea4BillingGuard)
export class QedixInvoiceStateController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async applyInvoicePaymentState(
    @Body()
    input: ApplyInvoicePaymentStateInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceInvoice',
      {
        id: input.invoiceId,
      },
      {
        paymentStatus:
          input.paymentStatus,
        paidAt:
          input.paymentStatus === 'paid'
            ? new Date()
            : null,
        providerVerified: false,
        updatedAt: new Date(),
      },
    );
  }
}
