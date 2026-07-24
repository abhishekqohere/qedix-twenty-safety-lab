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
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6WorkspaceGuard,
  QedixArea6WorkspaceRequest,
} from './qedix-area-6-workspace.guard';

class UpdateProfileInput {
  @IsUUID('4')
  profileId!: string;

  @IsString()
  @Length(1, 120)
  displayName!: string;
}

@Controller(
  'qedix-lab/area-6/profile',
)
@UseGuards(QedixArea6WorkspaceGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixUnscopedProfileUpdateController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateProfile(
    @Req()
    request: QedixArea6WorkspaceRequest,
    @Body()
    input: UpdateProfileInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceProfile',
      {
        id: input.profileId,
      },
      {
        displayName:
          input.displayName,
        changedByUserId:
          request.user.id,
        changedAt:
          new Date(),
      },
    );
  }
}
