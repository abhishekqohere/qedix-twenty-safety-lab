import {
  Body,
  Controller,
  IsIn,
  Patch,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea6WorkspaceGuard,
  QedixArea6WorkspaceRequest,
} from './qedix-area-6-workspace.guard';

class ArchiveTaskGroupInput {
  @IsIn([
    'completed',
    'cancelled',
  ])
  currentStatus!:
    | 'completed'
    | 'cancelled';
}

@Controller(
  'qedix-lab/area-6/tasks',
)
@UseGuards(QedixArea6WorkspaceGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixMassTaskUpdateController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('archive-by-status')
  async archiveTasksByStatus(
    @Req()
    request: QedixArea6WorkspaceRequest,
    @Body()
    input: ArchiveTaskGroupInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceTask',
      {
        status:
          input.currentStatus,
      },
      {
        archived: true,
        archivedAt:
          new Date(),
        archivedByUserId:
          request.user.id,
      },
    );
  }
}
