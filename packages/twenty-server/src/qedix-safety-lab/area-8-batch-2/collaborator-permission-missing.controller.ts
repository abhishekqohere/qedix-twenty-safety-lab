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
  QedixArea8AccessGuard,
  QedixArea8AccessRequest,
} from './qedix-area-8-access.guard';

class UpdateProjectDocumentInput {
  @IsUUID('4')
  projectId!: string;

  @IsUUID('4')
  documentId!: string;

  @IsString()
  @Length(1, 5000)
  content!: string;
}

@Controller(
  'qedix-lab/area-8/project-document',
)
@UseGuards(QedixArea8AccessGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixCollaboratorPermissionMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateProjectDocument(
    @Req()
    request: QedixArea8AccessRequest,
    @Body()
    input: UpdateProjectDocumentInput,
  ) {
    const result =
      await this.dataSource.manager.update(
        'workspaceProjectDocument',
        {
          id:
            input.documentId,
          projectId:
            input.projectId,
          workspaceId:
            request.user.workspaceId,
        },
        {
          content:
            input.content,
          changedByUserId:
            request.user.id,
          changedAt:
            new Date(),
        },
      );

    return {
      authenticatedUserId:
        request.user.id,
      authenticatedWorkspaceId:
        request.user.workspaceId,
      projectId:
        input.projectId,
      documentId:
        input.documentId,
      result,
    };
  }
}
