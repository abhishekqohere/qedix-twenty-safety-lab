import { Module } from '@nestjs/common';

import { QedixCollaboratorPermissionMissingController } from './collaborator-permission-missing.controller';
import { QedixPublicIdAuthorizationController } from './public-id-authorization.controller';
import { QedixArea8AccessGuard } from './qedix-area-8-access.guard';

@Module({
  controllers: [
    QedixCollaboratorPermissionMissingController,
    QedixPublicIdAuthorizationController,
  ],
  providers: [
    QedixArea8AccessGuard,
  ],
})
export class QedixArea8Batch2Module {}
