import {
  Body,
  Controller,
  Patch,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { IsUUID } from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea9StateGuard,
  QedixArea9StateRequest,
} from './qedix-area-9-state.guard';

class MarkInvoicePaidInput {
  @IsUUID('4')
  invoiceId!: string;
}

@Controller(
  'qedix-lab/area-9/invoice',
)
@UseGuards(QedixArea9StateGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixPaymentMarkPaidController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('mark-paid')
  async markInvoicePaid(
    @Req()
    request: QedixArea9StateRequest,
    @Body()
    input: MarkInvoicePaidInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceInvoice',
      {
        id:
          input.invoiceId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        paymentStatus:
          'paid',
        paidAt:
          new Date(),
        changedByUserId:
          request.user.id,
        updatedAt:
          new Date(),
      },
    );
  }
}
