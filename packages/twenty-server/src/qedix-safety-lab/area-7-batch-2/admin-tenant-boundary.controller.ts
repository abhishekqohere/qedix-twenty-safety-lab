import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea7AccessRequest,
  QedixArea7AdminGuard,
} from './qedix-area-7-access.guard';

type QedixAdminIntegrationRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  provider: string;
  status: string;
  secretReference: string;
};

@Controller(
  'qedix-lab/area-7/admin/integrations',
)
@UseGuards(QedixArea7AdminGuard)
export class QedixAdminTenantBoundaryController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async listAdminIntegrations(
    @Req()
    request: QedixArea7AccessRequest,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixAdminIntegrationRecord>(
          'workspaceIntegration',
        );

    const integrations =
      await repository.find({
        where: {
          status:
            'active',
        },
        select: {
          id: true,
          workspaceId: true,
          organizationId: true,
          provider: true,
          status: true,
          secretReference: true,
        },
      });

    return {
      authenticatedAdminId:
        request.user.id,
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      integrations,
    };
  }
}
