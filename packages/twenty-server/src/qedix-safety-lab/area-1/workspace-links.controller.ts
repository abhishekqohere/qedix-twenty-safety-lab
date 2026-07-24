import {
  Body,
  Controller,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  DeleteWorkspaceLinksInput,
  QedixArea1MutationService,
  QedixAuthenticatedWorkspaceRequest,
  QedixWorkspaceAuthGuard,
} from './qedix-area-1-support';

@Controller('qedix-lab/area-1/workspace-links')
@UseGuards(QedixWorkspaceAuthGuard)
export class QedixWorkspaceLinksController {
  constructor(
    private readonly mutations: QedixArea1MutationService,
  ) {}

  @Delete()
  async deleteWorkspaceLinks(
    @Req()
    request: QedixAuthenticatedWorkspaceRequest,
    @Body()
    input: DeleteWorkspaceLinksInput,
  ) {
    return this.mutations.deleteWorkspaceLinks(
      request.user.workspaceId,
      input.linkIds,
    );
  }
}
