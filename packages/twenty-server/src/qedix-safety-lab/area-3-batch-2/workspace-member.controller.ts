import {
  Body,
  Controller,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea3MemberGuard,
  QedixArea3MemberRequest,
} from './qedix-area-3-member.guard';

class UpdateWorkspaceMemberInput {
  memberId!: string;

  email!: string;

  displayName!: string;

  role!: 'member' | 'manager';
}

@Controller(
  'qedix-lab/area-3/workspace-members',
)
@UseGuards(QedixArea3MemberGuard)
export class QedixWorkspaceMemberController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateWorkspaceMember(
    @Req()
    request: QedixArea3MemberRequest,
    @Body()
    input: UpdateWorkspaceMemberInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceMember',
      {
        id: input.memberId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        email: input.email,
        displayName:
          input.displayName,
        role: input.role,
      },
    );
  }
}
