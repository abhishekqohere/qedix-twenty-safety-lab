import {
  Controller,
  Get,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea7AccessRequest,
  QedixArea7TenantGuard,
} from './qedix-area-7-access.guard';

type QedixSharedDomainRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  domain: string;
  visibility: string;
  status: string;
  verificationToken: string;
};

@Controller(
  'qedix-lab/area-7/shared-domains',
)
@UseGuards(QedixArea7TenantGuard)
export class QedixSharedResourceLeakageController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async listSharedDomains(
    @Req()
    request: QedixArea7AccessRequest,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixSharedDomainRecord>(
          'workspaceSharedDomain',
        );

    const domains =
      await repository.find({
        where: {
          visibility:
            'shared',
          status:
            'verified',
        },
        select: {
          id: true,
          workspaceId: true,
          organizationId: true,
          domain: true,
          visibility: true,
          status: true,
          verificationToken: true,
        },
      });

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      domains,
    };
  }
}
