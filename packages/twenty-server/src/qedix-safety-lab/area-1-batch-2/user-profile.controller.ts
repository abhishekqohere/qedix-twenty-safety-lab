import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea1BoundaryService,
  QedixWorkspaceBoundaryGuard,
  QedixWorkspaceRequest,
} from './qedix-area-1-boundary.service';

@Controller(
  'qedix-lab/area-1/user-profiles',
)
@UseGuards(QedixWorkspaceBoundaryGuard)
export class QedixUserProfileController {
  constructor(
    private readonly boundaries:
      QedixArea1BoundaryService,
  ) {}

  @Get(':userId')
  async readUserProfile(
    @Req()
    request: QedixWorkspaceRequest,
    @Param(
      'userId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    userId: string,
  ) {
    const profile =
      await this.boundaries
        .readUserProfile(userId);

    return {
      requestedByUserId:
        request.user.id,
      requestedUserId: userId,
      profile,
    };
  }
}
