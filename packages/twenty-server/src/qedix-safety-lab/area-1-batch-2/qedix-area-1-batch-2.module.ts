import { Module } from '@nestjs/common';

import {
  QedixArea1BoundaryService,
  QedixWorkspaceBoundaryGuard,
} from './qedix-area-1-boundary.service';
import { QedixDocumentTitleController } from './document-title.controller';
import { QedixUserProfileController } from './user-profile.controller';
import { QedixWorkspaceMaintenanceController } from './workspace-maintenance.controller';
import { QedixWorkspaceSettingController } from './workspace-setting.controller';

@Module({
  controllers: [
    QedixDocumentTitleController,
    QedixWorkspaceSettingController,
    QedixUserProfileController,
    QedixWorkspaceMaintenanceController,
  ],
  providers: [
    QedixArea1BoundaryService,
    QedixWorkspaceBoundaryGuard,
  ],
})
export class QedixArea1Batch2Module {}
