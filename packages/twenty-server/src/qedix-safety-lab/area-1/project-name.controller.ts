import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
} from '@nestjs/common';

import {
  QedixArea1MutationService,
  RenameWorkspaceInput,
} from './qedix-area-1-support';

@Controller('qedix-lab/area-1/projects')
export class QedixProjectNameController {
  constructor(
    private readonly mutations: QedixArea1MutationService,
  ) {}

  @Patch(':projectId/name')
  async renameProject(
    @Param(
      'projectId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    projectId: string,
    @Body()
    input: RenameWorkspaceInput,
  ) {
    return this.mutations.renameProject(
      projectId,
      input.name,
    );
  }
}
