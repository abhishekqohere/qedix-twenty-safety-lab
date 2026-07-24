import {
  Body,
  ConflictException,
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

type QedixInventoryRecord = {
  id: string;
  workspaceId: string;
  availableQuantity: number;
  reservationCount: number;
  updatedAt: Date;
};

class ReserveInventoryInput {
  @IsUUID('4')
  inventoryId!: string;

  @IsInt()
  @Min(1)
  @Max(100)
  quantity!: number;
}

@Controller(
  'qedix-lab/area-10/inventory-reservation',
)
@UseGuards(QedixArea10ConcurrencyGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixInventoryLockMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async reserveInventory(
    @Req()
    request: QedixArea10ConcurrencyRequest,
    @Body()
    input: ReserveInventoryInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixInventoryRecord>(
          'workspaceInventory',
        );

    const current =
      await repository.findOne({
        where: {
          id:
            input.inventoryId,
          workspaceId:
            request.user.workspaceId,
        },
      });

    if (!current) {
      throw new ConflictException(
        'Inventory record missing',
      );
    }

    if (
      current.availableQuantity <
      input.quantity
    ) {
      throw new ConflictException(
        'Insufficient inventory',
      );
    }

    const remainingQuantity =
      current.availableQuantity -
      input.quantity;

    return repository.update(
      {
        id:
          current.id,
        workspaceId:
          request.user.workspaceId,
      },
      {
        availableQuantity:
          remainingQuantity,
        reservationCount:
          current.reservationCount + 1,
        changedByUserId:
          request.user.id,
        updatedAt:
          new Date(),
      },
    );
  }
}
