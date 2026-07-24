import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea3MemberGuard,
  QedixArea3MemberRequest,
} from './qedix-area-3-member.guard';

type CreateWorkspaceLabelInput = {
  name: string;
  color: string;
  sortOrder: number;
};

@Controller(
  'qedix-lab/area-3/workspace-labels',
)
@UseGuards(QedixArea3MemberGuard)
export class QedixWorkspaceLabelController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async createWorkspaceLabel(
    @Req()
    request: QedixArea3MemberRequest,
    @Body()
    input: CreateWorkspaceLabelInput,
  ) {
    return this.dataSource.manager.insert(
      'workspaceLabel',
      {
        workspaceId:
          request.user.workspaceId,
        name: input.name,
        color: input.color,
        sortOrder: input.sortOrder,
      },
    );
  }
}
