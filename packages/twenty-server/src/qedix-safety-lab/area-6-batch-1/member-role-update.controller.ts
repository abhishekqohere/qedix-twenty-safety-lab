import {
  Body,
  Controller,
  IsEmail,
  IsIn,
  Patch,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea6WorkspaceGuard,
  QedixArea6WorkspaceRequest,
} from './qedix-area-6-workspace.guard';

class UpdateMemberRoleInput {
  @IsEmail()
  email!: string;

  @IsIn([
    'member',
    'manager',
  ])
  role!:
    | 'member'
    | 'manager';
}

@Controller(
  'qedix-lab/area-6/member-role',
)
@UseGuards(QedixArea6WorkspaceGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixMemberRoleUpdateController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateMemberRole(
    @Req()
    request: QedixArea6WorkspaceRequest,
    @Body()
    input: UpdateMemberRoleInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceMember',
      {
        email: input.email,
      },
      {
        role: input.role,
        changedByUserId:
          request.user.id,
        changedAt:
          new Date(),
      },
    );
  }
}
