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
  QedixArea7AccessRequest,
  QedixArea7TenantGuard,
} from './qedix-area-7-access.guard';

class RenameTenantProjectInput {
  @IsUUID('4')
  projectId!: string;

  @IsString()
  @Length(1, 120)
  displayName!: string;
}

@Controller(
  'qedix-lab/area-7/project-name',
)
@UseGuards(QedixArea7TenantGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixCrossTenantMutationController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async renameTenantProject(
    @Req()
    request: QedixArea7AccessRequest,
    @Body()
    input: RenameTenantProjectInput,
  ) {
    const result =
      await this.dataSource.manager.update(
        'workspaceProject',
        {
          id:
            input.projectId,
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

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      projectId:
        input.projectId,
      result,
    };
  }
}
