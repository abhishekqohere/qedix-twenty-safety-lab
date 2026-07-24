import { Module } from '@nestjs/common';

import { QedixAutomationConfigController } from './automation-config.controller';
import { QedixArea3MemberGuard } from './qedix-area-3-member.guard';
import { QedixWorkspaceLabelController } from './workspace-label.controller';
import { QedixWorkspaceMemberController } from './workspace-member.controller';

@Module({
  controllers: [
    QedixWorkspaceMemberController,
    QedixWorkspaceLabelController,
    QedixAutomationConfigController,
  ],
  providers: [
    QedixArea3MemberGuard,
  ],
})
export class QedixArea3Batch2Module {}
