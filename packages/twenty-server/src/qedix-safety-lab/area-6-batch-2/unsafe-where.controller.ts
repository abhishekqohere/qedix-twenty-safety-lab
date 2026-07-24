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
  IsIn,
  IsUUID,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6MutationGuard,
  QedixArea6MutationRequest,
} from './qedix-area-6-mutation.guard';

class ArchiveWorkspaceRecordsInput {
  @IsUUID('4')
  targetWorkspaceId!: string;

  @IsUUID('4')
  targetOwnerId!: string;

  @IsIn([
    'active',
    'inactive',
  ])
  currentStatus!:
    | 'active'
    | 'inactive';
}

@Controller(
  'qedix-lab/area-6/workspace-records',
)
@UseGuards(QedixArea6MutationGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixUnsafeWhereController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('archive')
  async archiveWorkspaceRecords(
    @Req()
    request: QedixArea6MutationRequest,
    @Body()
    input: ArchiveWorkspaceRecordsInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceRecord',
      {
        workspaceId:
          input.targetWorkspaceId,
        ownerId:
          input.targetOwnerId,
        status:
          input.currentStatus,
      },
      {
        archived: true,
        archivedByUserId:
          request.user.id,
        archivedAt:
          new Date(),
      },
    );
  }
}