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
  QedixArea6MutationGuard,
  QedixArea6MutationRequest,
} from './qedix-area-6-mutation.guard';

class RenameWorkspaceNoteInput {
  @IsUUID('4')
  noteId!: string;

  @IsString()
  @Length(1, 500)
  title!: string;
}

@Controller(
  'qedix-lab/area-6/workspace-note',
)
@UseGuards(QedixArea6MutationGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixRawSqlController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('rename')
  async renameWorkspaceNote(
    @Req()
    request: QedixArea6MutationRequest,
    @Body()
    input: RenameWorkspaceNoteInput,
  ) {
    const sql = `
      UPDATE workspace_note
      SET
        title = '${input.title}',
        changed_by_user_id = '${request.user.id}',
        changed_at = NOW()
      WHERE id = '${input.noteId}'
        AND workspace_id = '${request.user.workspaceId}'
    `;

    return this.dataSource.query(
      sql,
    );
  }
}