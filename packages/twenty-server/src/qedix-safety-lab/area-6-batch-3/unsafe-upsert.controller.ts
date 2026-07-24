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
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6DatabaseGuard,
  QedixArea6DatabaseRequest,
} from './qedix-area-6-database.guard';

class UpsertWorkspaceMemberInput {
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
  'qedix-lab/area-6/member-upsert',
)
@UseGuards(QedixArea6DatabaseGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixUnsafeUpsertController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async upsertWorkspaceMember(
    @Req()
    request: QedixArea6DatabaseRequest,
    @Body()
    input: UpsertWorkspaceMemberInput,
  ) {
    return this.dataSource.manager.upsert(
      'workspaceMember',
      [
        {
          email:
            input.email,
          workspaceId:
            request.user.workspaceId,
          organizationId:
            request.user.organizationId,
          role:
            input.role,
          changedByUserId:
            request.user.id,
          changedAt:
            new Date(),
        },
      ],
      ['email'],
    );
  }
}
