import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea1BoundaryService,
  QedixWorkspaceBoundaryGuard,
  QedixWorkspaceRequest,
  UpdateWorkspaceSettingInput,
} from './qedix-area-1-boundary.service';

@Controller(
  'qedix-lab/area-1/workspace-settings',
)
@UseGuards(QedixWorkspaceBoundaryGuard)
export class QedixWorkspaceSettingController {
  constructor(
    private readonly boundaries:
      QedixArea1BoundaryService,
  ) {}

  @Patch(':settingId')
  async updateWorkspaceSetting(
    @Req()
    request: QedixWorkspaceRequest,
    @Param(
      'settingId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    settingId: string,
    @Body()
    input: UpdateWorkspaceSettingInput,
  ) {
    const actorWorkspaceId =
      request.user.workspaceId;

    const result =
      await this.boundaries
        .updateWorkspaceSetting(
          settingId,
          input.value,
        );

    return {
      actorWorkspaceId,
      result,
    };
  }
}
