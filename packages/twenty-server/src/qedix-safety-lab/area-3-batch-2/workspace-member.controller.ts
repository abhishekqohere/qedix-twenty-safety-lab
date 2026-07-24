import {
  Body,
  Controller,
  Patch,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsEmail,
  IsIn,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea3MemberGuard,
  QedixArea3MemberRequest,
} from './qedix-area-3-member.guard';

class UpdateWorkspaceMemberInput {
  @IsUUID('4')
  memberId!: string;

  @IsEmail()
  email!: string;

  @IsString()
  @Length(1, 120)
  displayName!: string;

  @IsIn([
    'member',
    'manager',
  ])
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
  @UsePipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  )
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
