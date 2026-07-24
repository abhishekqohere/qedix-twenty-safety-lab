import {
  Body,
  Controller,
  Param,
  ParseUUIDPipe,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';

import {
  QedixArea1BoundaryService,
  QedixWorkspaceBoundaryGuard,
  QedixWorkspaceRequest,
  RenameDocumentInput,
} from './qedix-area-1-boundary.service';

@Controller(
  'qedix-lab/area-1/documents',
)
@UseGuards(QedixWorkspaceBoundaryGuard)
export class QedixDocumentTitleController {
  constructor(
    private readonly boundaries:
      QedixArea1BoundaryService,
  ) {}

  @Patch(':documentId/title')
  async renameDocument(
    @Req()
    request: QedixWorkspaceRequest,
    @Param(
      'documentId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    documentId: string,
    @Body()
    input: RenameDocumentInput,
  ) {
    return this.boundaries.renameDocument(
      documentId,
      request.user.workspaceId,
      input.title,
    );
  }
}
