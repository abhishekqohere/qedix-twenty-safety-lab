import { Module } from '@nestjs/common';

import { QedixActivitySearchController } from './activity-search.controller';
import { QedixContactImportController } from './contact-import.controller';
import { QedixArea3WorkspaceAuthGuard } from './qedix-area-3-auth.guard';
import { QedixWorkspaceNoteController } from './workspace-note.controller';

@Module({
  controllers: [
    QedixWorkspaceNoteController,
    QedixActivitySearchController,
    QedixContactImportController,
  ],
  providers: [
    QedixArea3WorkspaceAuthGuard,
  ],
})
export class QedixArea3Batch1Module {}
