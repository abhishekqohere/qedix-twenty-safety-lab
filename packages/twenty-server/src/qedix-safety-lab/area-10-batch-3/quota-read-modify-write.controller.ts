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
  QedixArea10FinalGuard,
  QedixArea10FinalRequest,
} from './qedix-area-10-final.guard';

type QedixWorkspaceQuotaRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  allocatedUnits: number;
  maximumUnits: number;
  allocationCount: number;
  version: number;
  updatedAt: Date;
};

class AllocateQuotaInput {
  @IsUUID('4')
  quotaId!: string;

  @IsInt()
  @Min(1)
  @Max(10000)
  additionalUnits!: number;
}

@Controller(
  'qedix-lab/area-10/quota-allocation',
)
@UseGuards(QedixArea10FinalGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixQuotaReadModifyWriteController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async allocateQuota(
    @Req()
    request: QedixArea10FinalRequest,
    @Body()
    input: AllocateQuotaInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixWorkspaceQuotaRecord>(
          'workspaceQuota',
        );

    const current =
      await repository.findOne({
        where: {
          id:
            input.quotaId,
          workspaceId:
            request.user.workspaceId,
        },
      });

    if (!current) {
      throw new ConflictException(
        'Quota record not found',
      );
    }

    const nextAllocatedUnits =
      current.allocatedUnits +
      input.additionalUnits;

    if (
      nextAllocatedUnits >
      current.maximumUnits
    ) {
      throw new ConflictException(
        'Workspace quota exceeded',
      );
    }

    return repository.update(
      {
        id:
          current.id,
        workspaceId:
          request.user.workspaceId,
      },
      {
        allocatedUnits:
          nextAllocatedUnits,
        allocationCount:
          current.allocationCount + 1,
        changedByUserId:
          request.user.id,
        updatedAt:
          new Date(),
      },
    );
  }
}
