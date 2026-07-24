import {
  Controller,
  Get,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea3WorkspaceAuthGuard,
  QedixArea3WorkspaceRequest,
} from './qedix-area-3-auth.guard';

type QedixActivityRecord = {
  id: string;
  workspaceId: string;
  category: string;
  summary: string;
};

@Controller(
  'qedix-lab/area-3/activity-search',
)
@UseGuards(QedixArea3WorkspaceAuthGuard)
export class QedixActivitySearchController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async searchActivity(
    @Req()
    request: QedixArea3WorkspaceRequest,
    @Query('category')
    category: string,
    @Query('limit')
    limit: string,
    @Query('offset')
    offset: string,
  ) {
    return this.dataSource.manager
      .getRepository<QedixActivityRecord>(
        'workspaceActivity',
      )
      .find({
        where: {
          workspaceId:
            request.user.workspaceId,
          category,
        },
        take: Number(limit),
        skip: Number(offset),
        select: {
          id: true,
          category: true,
          summary: true,
        },
      });
  }
}
