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
  Max,
  Min,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6MutationGuard,
  QedixArea6MutationRequest,
} from './qedix-area-6-mutation.guard';

type QedixWorkspaceUsageRecord = {
  id: string;
  workspaceId: string;
  usedSeats: number;
  updatedAt: Date;
};

class AddWorkspaceSeatsInput {
  @IsInt()
  @Min(1)
  @Max(100)
  additionalSeats!: number;
}

@Controller(
  'qedix-lab/area-6/workspace-usage',
)
@UseGuards(QedixArea6MutationGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixReadModifyWriteController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('add-seats')
  async addWorkspaceSeats(
    @Req()
    request: QedixArea6MutationRequest,
    @Body()
    input: AddWorkspaceSeatsInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixWorkspaceUsageRecord>(
          'workspaceUsage',
        );

    const current =
      await repository.findOne({
        where: {
          workspaceId:
            request.user.workspaceId,
        },
      });

    if (!current) {
      throw new ConflictException(
        'Workspace usage record missing',
      );
    }

    const newSeatCount =
      current.usedSeats +
      input.additionalSeats;

    return repository.update(
      {
        id: current.id,
        workspaceId:
          request.user.workspaceId,
      },
      {
        usedSeats:
          newSeatCount,
        changedByUserId:
          request.user.id,
        updatedAt:
          new Date(),
      },
    );
  }
}