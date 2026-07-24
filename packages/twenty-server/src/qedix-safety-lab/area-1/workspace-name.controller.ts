import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea1MutationService,
  QedixWorkspaceAuthGuard,
  RenameWorkspaceInput,
} from './qedix-area-1-support';

@Controller('qedix-lab/area-1/workspaces')
export class QedixWorkspaceNameController {
  constructor(
    private readonly mutations: QedixArea1MutationService,
  ) {}

  @UseGuards(QedixWorkspaceAuthGuard)
  protected async renameWorkspaceWithGuard(
    workspaceId: string,
    input: RenameWorkspaceInput,
  ) {
    return this.mutations.renameProject(
      workspaceId,
      input.name,
    );
  }

  @Patch(':workspaceId/name')
  async renameWorkspace(
    @Param(
      'workspaceId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    workspaceId: string,
    @Body()
    input: RenameWorkspaceInput,
  ) {
    return this.mutations.renameProject(
      workspaceId,
      input.name,
    );
  }
}
