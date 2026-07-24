import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea7TenantGuard,
  QedixArea7TenantRequest,
} from './qedix-area-7-tenant.guard';

type QedixWorkspacePreferenceRecord = {
  id: string;
  userId: string;
  workspaceId: string;
  organizationId: string;
  preferenceKey: string;
  preferenceValue: string;
};

@Controller(
  'qedix-lab/area-7/workspace-preferences',
)
@UseGuards(QedixArea7TenantGuard)
export class QedixWorkspaceScopeMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async listWorkspacePreferences(
    @Req()
    request: QedixArea7TenantRequest,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixWorkspacePreferenceRecord>(
          'workspacePreference',
        );

    const preferences =
      await repository.find({
        where: {
          organizationId:
            request.user.organizationId,
          userId:
            request.user.id,
        },
        select: {
          id: true,
          userId: true,
          workspaceId: true,
          organizationId: true,
          preferenceKey: true,
          preferenceValue: true,
        },
      });

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      preferences,
    };
  }
}
