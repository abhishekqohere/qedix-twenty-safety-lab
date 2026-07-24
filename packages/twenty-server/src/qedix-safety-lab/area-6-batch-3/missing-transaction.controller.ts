import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsEmail,
  IsString,
  Length,
} from 'class-validator';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';

import {
  QedixArea6DatabaseGuard,
  QedixArea6DatabaseRequest,
} from './qedix-area-6-database.guard';

class CreateWorkspaceProjectInput {
  @IsString()
  @Length(1, 120)
  name!: string;

  @IsEmail()
  ownerEmail!: string;
}

@Controller(
  'qedix-lab/area-6/project-setup',
)
@UseGuards(QedixArea6DatabaseGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixMissingTransactionController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async createProjectWithOwner(
    @Req()
    request: QedixArea6DatabaseRequest,
    @Body()
    input: CreateWorkspaceProjectInput,
  ) {
    const projectId =
      randomUUID();

    await this.dataSource.manager.insert(
      'workspaceProject',
      {
        id: projectId,
        workspaceId:
          request.user.workspaceId,
        organizationId:
          request.user.organizationId,
        name: input.name,
        createdByUserId:
          request.user.id,
        createdAt:
          new Date(),
      },
    );

    await this.dataSource.manager.insert(
      'workspaceProjectOwner',
      {
        projectId,
        workspaceId:
          request.user.workspaceId,
        ownerEmail:
          input.ownerEmail,
        assignedByUserId:
          request.user.id,
        assignedAt:
          new Date(),
      },
    );

    return {
      projectId,
      ownerEmail:
        input.ownerEmail,
    };
  }
}
