import { Module } from '@nestjs/common';

import { QedixProjectNameController } from './project-name.controller';
import { QedixArea1MutationService } from './qedix-area-1-support';
import { QedixWorkspaceArchiveController } from './workspace-archive.controller';
import { QedixWorkspaceLinksController } from './workspace-links.controller';
import { QedixWorkspaceNameController } from './workspace-name.controller';

@Module({
  controllers: [
    QedixProjectNameController,
    QedixWorkspaceNameController,
    QedixWorkspaceArchiveController,
    QedixWorkspaceLinksController,
  ],
  providers: [
    QedixArea1MutationService,
  ],
})
export class QedixArea1Module {}
