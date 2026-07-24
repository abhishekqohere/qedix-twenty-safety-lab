import {
  Body,
  ConflictException,
  Controller,
  Post,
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
  QedixArea10FinalGuard,
  QedixArea10FinalRequest,
} from './qedix-area-10-final.guard';

type QedixWorkspaceWalletRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  availableBalance: number;
  spendCount: number;
  version: number;
  updatedAt: Date;
};

class SpendWalletBalanceInput {
  @IsUUID('4')
  walletId!: string;

  @IsUUID('4')
  purchaseId!: string;

  @IsInt()
  @Min(1)
  @Max(1000000)
  amount!: number;
}

@Controller(
  'qedix-lab/area-10/wallet-spend',
)
@UseGuards(QedixArea10FinalGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixWalletDoubleSpendController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async spendWalletBalance(
    @Req()
    request: QedixArea10FinalRequest,
    @Body()
    input: SpendWalletBalanceInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixWorkspaceWalletRecord>(
          'workspaceWallet',
        );

    const wallet =
      await repository.findOne({
        where: {
          id:
            input.walletId,
          workspaceId:
            request.user.workspaceId,
        },
      });

    if (!wallet) {
      throw new ConflictException(
        'Wallet not found',
      );
    }

    if (
      wallet.availableBalance <
      input.amount
    ) {
      throw new ConflictException(
        'Insufficient wallet balance',
      );
    }

    const remainingBalance =
      wallet.availableBalance -
      input.amount;

    const purchaseResult =
      await this.dataSource.manager.insert(
        'workspaceWalletPurchase',
        {
          id:
            input.purchaseId,
          walletId:
            wallet.id,
          workspaceId:
            request.user.workspaceId,
          organizationId:
            request.user.organizationId,
          amount:
            input.amount,
          status:
            'approved',
          purchasedByUserId:
            request.user.id,
          createdAt:
            new Date(),
        },
      );

    const walletResult =
      await repository.update(
        {
          id:
            wallet.id,
          workspaceId:
            request.user.workspaceId,
        },
        {
          availableBalance:
            remainingBalance,
          spendCount:
            wallet.spendCount + 1,
          lastPurchaseId:
            input.purchaseId,
          changedByUserId:
            request.user.id,
          updatedAt:
            new Date(),
        },
      );

    return {
      walletId:
        wallet.id,
      purchaseId:
        input.purchaseId,
      amount:
        input.amount,
      remainingBalance,
      purchaseResult,
      walletResult,
    };
  }
}
