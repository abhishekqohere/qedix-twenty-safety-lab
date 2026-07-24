import { Module } from '@nestjs/common';

import { QedixArea3MemberGuard } from './qedix-area-3-member.guard';
import { QedixWorkspaceMemberController } from './workspace-member.controller';

@Module({
  controllers: [
    QedixWorkspaceMemberController,
  ],
  providers: [
    QedixArea3MemberGuard,
  ],
})
export class QedixArea3Batch2Module {}
