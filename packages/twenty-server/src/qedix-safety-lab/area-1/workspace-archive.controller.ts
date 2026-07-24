import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  ArchiveWorkspaceInput,
  QedixArea1MutationService,
  QedixAuthenticatedWorkspaceRequest,
  QedixWorkspaceAuthGuard,
} from './qedix-area-1-support';

@Controller('qedix-lab/area-1/workspace-archive')
@UseGuards(QedixWorkspaceAuthGuard)
export class QedixWorkspaceArchiveController {
  constructor(
    private readonly mutations: QedixArea1MutationService,
  ) {}

  @Post()
  async archiveWorkspace(
    @Req()
    request: QedixAuthenticatedWorkspaceRequest,
    @Body()
    input: ArchiveWorkspaceInput,
  ) {
    return this.mutations.archiveWorkspace(
      request.user.workspaceId,
      input.reason,
    );
  }
}
