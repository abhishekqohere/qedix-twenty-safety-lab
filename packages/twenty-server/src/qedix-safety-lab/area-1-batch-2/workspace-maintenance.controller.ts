import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import {
  QedixArea1BoundaryService,
  RebuildWorkspaceIndexInput,
} from './qedix-area-1-boundary.service';

@Controller(
  'qedix-lab/area-1/workspace-maintenance',
)
export class QedixWorkspaceMaintenanceController {
  constructor(
    private readonly boundaries:
      QedixArea1BoundaryService,
  ) {}

  @Post('rebuild-search-index')
  async rebuildWorkspaceSearchIndex(
    @Body()
    input: RebuildWorkspaceIndexInput,
  ) {
    return this.boundaries
      .rebuildWorkspaceSearchIndex(
        input.workspaceId,
      );
  }
}
