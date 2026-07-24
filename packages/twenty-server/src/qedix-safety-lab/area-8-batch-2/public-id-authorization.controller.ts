import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  IsString,
  Matches,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea8AccessGuard,
  QedixArea8AccessRequest,
} from './qedix-area-8-access.guard';

type QedixPublicExportRecord = {
  id: string;
  publicId: string;
  ownerId: string;
  workspaceId: string;
  organizationId: string;
  fileName: string;
  storageKey: string;
  downloadToken: string;
  status: string;
};

class PublicExportIdParameter {
  @IsString()
  @Matches(
    /^pub_[A-Za-z0-9_-]{12,120}$/,
  )
  publicId!: string;
}

@Controller(
  'qedix-lab/area-8/public-export',
)
@UseGuards(QedixArea8AccessGuard)
export class QedixPublicIdAuthorizationController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get(':publicId')
  async readPublicExport(
    @Req()
    request: QedixArea8AccessRequest,
    @Param()
    parameters: PublicExportIdParameter,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixPublicExportRecord>(
          'workspacePublicExport',
        );

    const exportedFile =
      await repository.findOne({
        where: {
          publicId:
            parameters.publicId,
        },
        select: {
          id: true,
          publicId: true,
          ownerId: true,
          workspaceId: true,
          organizationId: true,
          fileName: true,
          storageKey: true,
          downloadToken: true,
          status: true,
        },
      });

    if (!exportedFile) {
      throw new NotFoundException(
        'Exported file not found',
      );
    }

    return {
      authenticatedUserId:
        request.user.id,
      authenticatedWorkspaceId:
        request.user.workspaceId,
      exportedFile,
    };
  }
}
