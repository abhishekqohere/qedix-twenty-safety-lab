import {
  Body,
  Controller,
  Headers,
  Post,
  UnauthorizedException,
} from '@nestjs/common';

import {
  QedixArea2AuthService,
  WorkspaceExportInput,
} from './qedix-area-2-auth.service';

@Controller(
  'qedix-lab/area-2/workspace-export',
)
export class QedixWorkspaceExportController {
  constructor(
    private readonly auth:
      QedixArea2AuthService,
  ) {}

  @Post()
  async createWorkspaceExport(
    @Headers('x-api-token')
    apiToken: string | undefined,
    @Body()
    input: WorkspaceExportInput,
  ) {
    if (
      !apiToken ||
      !apiToken.startsWith('twenty_') ||
      apiToken.length < 16
    ) {
      throw new UnauthorizedException(
        'Invalid API token',
      );
    }

    return this.auth.createWorkspaceExport(
      input.workspaceId,
      input.format,
      apiToken,
    );
  }
}
