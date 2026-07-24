import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea3WorkspaceAuthGuard,
  QedixArea3WorkspaceRequest,
} from './qedix-area-3-auth.guard';

@Controller(
  'qedix-lab/area-3/workspace-notes',
)
@UseGuards(QedixArea3WorkspaceAuthGuard)
export class QedixWorkspaceNoteController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async createWorkspaceNote(
    @Req()
    request: QedixArea3WorkspaceRequest,
    @Body()
    input: Record<string, any>,
  ) {
    return this.dataSource.manager.insert(
      'workspaceNote',
      {
        workspaceId:
          request.user.workspaceId,
        title: input.title,
        body: input.body,
        visibility: input.visibility,
      },
    );
  }
}
