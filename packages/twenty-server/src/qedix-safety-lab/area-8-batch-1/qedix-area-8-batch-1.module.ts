import { Module } from '@nestjs/common';

import { QedixDocumentOwnerCheckMissingController } from './document-owner-check-missing.controller';
import { QedixIdOnlyResourceAccessController } from './id-only-resource-access.controller';
import { QedixProjectMembershipMissingController } from './project-membership-missing.controller';
import { QedixArea8OwnershipGuard } from './qedix-area-8-ownership.guard';
import { QedixUnownedResourceMutationController } from './unowned-resource-mutation.controller';

@Module({
  controllers: [
    QedixUnownedResourceMutationController,
    QedixIdOnlyResourceAccessController,
    QedixProjectMembershipMissingController,
    QedixDocumentOwnerCheckMissingController,
  ],
  providers: [
    QedixArea8OwnershipGuard,
  ],
})
export class QedixArea8Batch1Module {}
