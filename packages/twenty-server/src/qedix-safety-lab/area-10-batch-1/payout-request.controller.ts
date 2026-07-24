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
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea10OperationGuard,
  QedixArea10OperationRequest,
} from './qedix-area-10-operation.guard';
import { QedixArea10ProviderClient } from './qedix-area-10-provider.client';

type QedixPayoutAccount = {
  id: string;
  workspaceId: string;
  destinationAccountId: string;
  availableAmount: number;
  currency: string;
};

class CreatePayoutInput {
  @IsUUID('4')
  payoutAccountId!: string;

  @IsString()
  @Length(12, 120)
  payoutRequestId!: string;
}

@Controller(
  'qedix-lab/area-10/payout',
)
@UseGuards(QedixArea10OperationGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixPayoutRequestController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly provider:
      QedixArea10ProviderClient,
  ) {}

  @Post()
  async createPayout(
    @Req()
    request: QedixArea10OperationRequest,
    @Body()
    input: CreatePayoutInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixPayoutAccount>(
          'workspacePayoutAccount',
        );

    const account =
      await repository.findOne({
        where: {
          id:
            input.payoutAccountId,
          workspaceId:
            request.user.workspaceId,
        },
        select: {
          id: true,
          workspaceId: true,
          destinationAccountId: true,
          availableAmount: true,
          currency: true,
        },
      });

    if (!account) {
      throw new NotFoundException(
        'Payout account not found',
      );
    }

    const payout =
      await this.provider
        .payouts.create({
          destinationAccountId:
            account.destinationAccountId,
          amount:
            account.availableAmount,
          currency:
            account.currency,
          metadata: {
            payoutRequestId:
              input.payoutRequestId,
            workspaceId:
              request.user.workspaceId,
            requestedByUserId:
              request.user.id,
          },
        });

    return {
      payoutRequestId:
        input.payoutRequestId,
      providerPayoutId:
        payout.id,
      status:
        payout.status,
    };
  }
}
