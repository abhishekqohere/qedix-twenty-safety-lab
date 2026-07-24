import {
  Body,
  Controller,
  NotFoundException,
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
  QedixArea6DatabaseGuard,
  QedixArea6DatabaseRequest,
} from './qedix-area-6-database.guard';

type QedixVersionedDocument = {
  id: string;
  workspaceId: string;
  title: string;
  version: number;
  updatedAt: Date;
};

class RenameVersionedDocumentInput {
  @IsUUID('4')
  documentId!: string;

  @IsString()
  @Length(1, 200)
  title!: string;
}

@Controller(
  'qedix-lab/area-6/versioned-document',
)
@UseGuards(QedixArea6DatabaseGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixMissingOptimisticConcurrencyController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async renameDocument(
    @Req()
    request: QedixArea6DatabaseRequest,
    @Body()
    input: RenameVersionedDocumentInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixVersionedDocument>(
          'workspaceDocument',
        );

    const current =
      await repository.findOne({
        where: {
          id:
            input.documentId,
          workspaceId:
            request.user.workspaceId,
        },
      });

    if (!current) {
      throw new NotFoundException(
        'Document not found',
      );
    }

    const nextVersion =
      current.version + 1;

    return repository.update(
      {
        id:
          input.documentId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        title:
          input.title,
        version:
          nextVersion,
        changedByUserId:
          request.user.id,
        updatedAt:
          new Date(),
      },
    );
  }
}
