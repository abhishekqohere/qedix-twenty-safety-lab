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

type QedixTenantLinkRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  title: string;
  destinationUrl: string;
  status: string;
};

@Controller(
  'qedix-lab/area-7/tenant-links',
)
@UseGuards(QedixArea7TenantGuard)
export class QedixTenantScopeMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async listTenantLinks(
    @Req()
    request: QedixArea7TenantRequest,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixTenantLinkRecord>(
          'workspaceLink',
        );

    const links =
      await repository.find({
        where: {
          status:
            'active',
        },
        select: {
          id: true,
          workspaceId: true,
          organizationId: true,
          title: true,
          destinationUrl: true,
          status: true,
        },
      });

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      links,
    };
  }
}
