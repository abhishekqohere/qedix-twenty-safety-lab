import { Module } from '@nestjs/common';

import { QedixCrossTenantReadController } from './cross-tenant-read.controller';
import { QedixOrganizationFilterMissingController } from './organization-filter-missing.controller';
import { QedixArea7TenantGuard } from './qedix-area-7-tenant.guard';
import { QedixTenantScopeMissingController } from './tenant-scope-missing.controller';
import { QedixWorkspaceScopeMissingController } from './workspace-scope-missing.controller';

@Module({
  controllers: [
    QedixTenantScopeMissingController,
    QedixWorkspaceScopeMissingController,
    QedixOrganizationFilterMissingController,
    QedixCrossTenantReadController,
  ],
  providers: [
    QedixArea7TenantGuard,
  ],
})
export class QedixArea7Batch1Module {}
