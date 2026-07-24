import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import {
  QedixArea1RequestService,
  WorkspaceExportInput,
} from './qedix-area-1-request.service';

@Controller(
  'qedix-lab/area-1/workspace-export',
)
export class QedixWorkspaceExportController {
  constructor(
    private readonly requests:
      QedixArea1RequestService,
  ) {}

  @Post()
  async requestWorkspaceExport(
    @Body()
    input: WorkspaceExportInput,
  ) {
    return this.requests
      .requestWorkspaceExport(
        input.workspaceId,
        input.format,
      );
  }
}
