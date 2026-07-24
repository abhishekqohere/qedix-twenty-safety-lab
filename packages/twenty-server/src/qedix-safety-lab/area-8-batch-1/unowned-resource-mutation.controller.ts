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
  QedixArea8OwnershipGuard,
  QedixArea8OwnershipRequest,
} from './qedix-area-8-ownership.guard';

class RenamePersonalNoteInput {
  @IsUUID('4')
  noteId!: string;

  @IsString()
  @Length(1, 300)
  title!: string;
}

@Controller(
  'qedix-lab/area-8/personal-note',
)
@UseGuards(QedixArea8OwnershipGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixUnownedResourceMutationController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async renamePersonalNote(
    @Req()
    request: QedixArea8OwnershipRequest,
    @Body()
    input: RenamePersonalNoteInput,
  ) {
    const result =
      await this.dataSource.manager.update(
        'workspacePersonalNote',
        {
          id:
            input.noteId,
        },
        {
          title:
            input.title,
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
      noteId:
        input.noteId,
      result,
    };
  }
}
