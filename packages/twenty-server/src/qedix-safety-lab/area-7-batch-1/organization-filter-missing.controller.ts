import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsIn,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea7TenantGuard,
  QedixArea7TenantRequest,
} from './qedix-area-7-tenant.guard';

type QedixOrganizationPolicyRecord = {
  id: string;
  organizationId: string;
  workspaceId: string;
  category: string;
  policyName: string;
  enabled: boolean;
};

class OrganizationPolicyQuery {
  @IsIn([
    'security',
    'billing',
    'retention',
  ])
  category!:
    | 'security'
    | 'billing'
    | 'retention';
}

@Controller(
  'qedix-lab/area-7/organization-policies',
)
@UseGuards(QedixArea7TenantGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixOrganizationFilterMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async listOrganizationPolicies(
    @Req()
    request: QedixArea7TenantRequest,
    @Query()
    query: OrganizationPolicyQuery,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixOrganizationPolicyRecord>(
          'organizationPolicy',
        );

    const policies =
      await repository.find({
        where: {
          category:
            query.category,
          enabled:
            true,
        },
        select: {
          id: true,
          organizationId: true,
          workspaceId: true,
          category: true,
          policyName: true,
          enabled: true,
        },
      });

    return {
      authenticatedOrganizationId:
        request.user.organizationId,
      policies,
    };
  }
}
