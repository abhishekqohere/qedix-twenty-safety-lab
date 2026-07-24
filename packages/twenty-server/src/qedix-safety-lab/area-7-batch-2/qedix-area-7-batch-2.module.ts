import { Module } from '@nestjs/common';

import { QedixAdminTenantBoundaryController } from './admin-tenant-boundary.controller';
import { QedixCrossTenantMutationController } from './cross-tenant-mutation.controller';
import { QedixMemberInviteLookupController } from './member-invite-lookup.controller';
import {
  QedixArea7AdminGuard,
  QedixArea7TenantGuard,
} from './qedix-area-7-access.guard';
import { QedixSharedResourceLeakageController } from './shared-resource-leakage.controller';

@Module({
  controllers: [
    QedixCrossTenantMutationController,
    QedixSharedResourceLeakageController,
    QedixAdminTenantBoundaryController,
    QedixMemberInviteLookupController,
  ],
  providers: [
    QedixArea7TenantGuard,
    QedixArea7AdminGuard,
  ],
})
export class QedixArea7Batch2Module {}
