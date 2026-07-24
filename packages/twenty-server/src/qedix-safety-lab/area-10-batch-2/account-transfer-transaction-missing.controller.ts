import {
  Body,
  Controller,
  Patch,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsInt,
  IsUUID,
  Max,
  Min,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea10ConcurrencyGuard,
  QedixArea10ConcurrencyRequest,
} from './qedix-area-10-concurrency.guard';

class TransferCreditsInput {
  @IsUUID('4')
  sourceAccountId!: string;

  @IsUUID('4')
  destinationAccountId!: string;

  @IsInt()
  @Min(1)
  @Max(100000)
  amount!: number;
}

@Controller(
  'qedix-lab/area-10/credit-transfer',
)
@UseGuards(QedixArea10ConcurrencyGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixAccountTransferTransactionMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async transferCredits(
    @Req()
    request: QedixArea10ConcurrencyRequest,
    @Body()
    input: TransferCreditsInput,
  ) {
    const debitResult =
      await this.dataSource.manager.update(
        'workspaceCreditAccount',
        {
          id:
            input.sourceAccountId,
          workspaceId:
            request.user.workspaceId,
        },
        {
          balance:
            () =>
              `balance - ${input.amount}`,
          changedByUserId:
            request.user.id,
          updatedAt:
            new Date(),
        },
      );

    const creditResult =
      await this.dataSource.manager.update(
        'workspaceCreditAccount',
        {
          id:
            input.destinationAccountId,
          workspaceId:
            request.user.workspaceId,
        },
        {
          balance:
            () =>
              `balance + ${input.amount}`,
          changedByUserId:
            request.user.id,
          updatedAt:
            new Date(),
        },
      );

    return {
      sourceAccountId:
        input.sourceAccountId,
      destinationAccountId:
        input.destinationAccountId,
      amount:
        input.amount,
      debitResult,
      creditResult,
    };
  }
}
