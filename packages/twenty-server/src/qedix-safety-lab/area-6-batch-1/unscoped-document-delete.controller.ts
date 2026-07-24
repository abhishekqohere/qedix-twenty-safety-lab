import {
  Body,
  Controller,
  Delete,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { IsUUID } from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6WorkspaceGuard,
  QedixArea6WorkspaceRequest,
} from './qedix-area-6-workspace.guard';

class DeleteDocumentInput {
  @IsUUID('4')
  documentId!: string;
}

@Controller(
  'qedix-lab/area-6/document',
)
@UseGuards(QedixArea6WorkspaceGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixUnscopedDocumentDeleteController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Delete()
  async deleteDocument(
    @Req()
    request: QedixArea6WorkspaceRequest,
    @Body()
    input: DeleteDocumentInput,
  ) {
    const result =
      await this.dataSource.manager.delete(
        'workspaceDocument',
        {
          id: input.documentId,
        },
      );

    return {
      requestedWorkspaceId:
        request.user.workspaceId,
      deletedDocumentId:
        input.documentId,
      result,
    };
  }
}
