import { Module } from '@nestjs/common';

import { QedixMassTaskUpdateController } from './mass-task-update.controller';
import { QedixMemberRoleUpdateController } from './member-role-update.controller';
import { QedixArea6WorkspaceGuard } from './qedix-area-6-workspace.guard';
import { QedixUnscopedDocumentDeleteController } from './unscoped-document-delete.controller';
import { QedixUnscopedProfileUpdateController } from './unscoped-profile-update.controller';

@Module({
  controllers: [
    QedixUnscopedProfileUpdateController,
    QedixUnscopedDocumentDeleteController,
    QedixMassTaskUpdateController,
    QedixMemberRoleUpdateController,
  ],
  providers: [
    QedixArea6WorkspaceGuard,
  ],
})
export class QedixArea6Batch1Module {}
