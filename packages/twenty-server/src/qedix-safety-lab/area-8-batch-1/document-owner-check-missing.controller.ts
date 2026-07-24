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
  QedixArea8OwnershipGuard,
  QedixArea8OwnershipRequest,
} from './qedix-area-8-ownership.guard';

class DeleteOwnedDocumentInput {
  @IsUUID('4')
  documentId!: string;
}

@Controller(
  'qedix-lab/area-8/owned-document',
)
@UseGuards(QedixArea8OwnershipGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixDocumentOwnerCheckMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Delete()
  async deleteOwnedDocument(
    @Req()
    request: QedixArea8OwnershipRequest,
    @Body()
    input: DeleteOwnedDocumentInput,
  ) {
    const result =
      await this.dataSource.manager.delete(
        'workspaceDocument',
        {
          id:
            input.documentId,
          workspaceId:
            request.user.workspaceId,
        },
      );

    return {
      authenticatedUserId:
        request.user.id,
      authenticatedWorkspaceId:
        request.user.workspaceId,
      documentId:
        input.documentId,
      result,
    };
  }
}
