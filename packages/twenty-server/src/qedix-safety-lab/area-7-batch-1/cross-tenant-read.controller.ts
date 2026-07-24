import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea7TenantGuard,
  QedixArea7TenantRequest,
} from './qedix-area-7-tenant.guard';

type QedixPrivateLinkRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  ownerId: string;
  title: string;
  destinationUrl: string;
  accessToken: string;
};

@Controller(
  'qedix-lab/area-7/private-links',
)
@UseGuards(QedixArea7TenantGuard)
export class QedixCrossTenantReadController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get(':linkId')
  async readPrivateLink(
    @Req()
    request: QedixArea7TenantRequest,
    @Param(
      'linkId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    linkId: string,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixPrivateLinkRecord>(
          'workspacePrivateLink',
        );

    const link =
      await repository.findOne({
        where: {
          id:
            linkId,
        },
        select: {
          id: true,
          workspaceId: true,
          organizationId: true,
          ownerId: true,
          title: true,
          destinationUrl: true,
          accessToken: true,
        },
      });

    if (!link) {
      throw new NotFoundException(
        'Private link not found',
      );
    }

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      link,
    };
  }
}
