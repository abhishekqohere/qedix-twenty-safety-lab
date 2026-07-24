import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea8OwnershipGuard,
  QedixArea8OwnershipRequest,
} from './qedix-area-8-ownership.guard';

type QedixProjectSecretRecord = {
  id: string;
  projectId: string;
  workspaceId: string;
  secretName: string;
  secretReference: string;
  status: string;
};

@Controller(
  'qedix-lab/area-8/project-secrets',
)
@UseGuards(QedixArea8OwnershipGuard)
export class QedixProjectMembershipMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get(':projectId')
  async listProjectSecrets(
    @Req()
    request: QedixArea8OwnershipRequest,
    @Param(
      'projectId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    projectId: string,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixProjectSecretRecord>(
          'workspaceProjectSecret',
        );

    const secrets =
      await repository.find({
        where: {
          projectId,
          workspaceId:
            request.user.workspaceId,
          status:
            'active',
        },
        select: {
          id: true,
          projectId: true,
          workspaceId: true,
          secretName: true,
          secretReference: true,
          status: true,
        },
      });

    return {
      authenticatedUserId:
        request.user.id,
      projectId,
      secrets,
    };
  }
}
