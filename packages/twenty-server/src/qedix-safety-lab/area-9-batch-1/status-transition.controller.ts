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
  IsIn,
  IsUUID,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea9StateGuard,
  QedixArea9StateRequest,
} from './qedix-area-9-state.guard';

class UpdateStateRecordInput {
  @IsUUID('4')
  recordId!: string;

  @IsIn([
    'draft',
    'active',
    'suspended',
    'archived',
  ])
  nextStatus!:
    | 'draft'
    | 'active'
    | 'suspended'
    | 'archived';
}

@Controller(
  'qedix-lab/area-9/state-record',
)
@UseGuards(QedixArea9StateGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixStatusTransitionController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateRecordStatus(
    @Req()
    request: QedixArea9StateRequest,
    @Body()
    input: UpdateStateRecordInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceStateRecord',
      {
        id:
          input.recordId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        status:
          input.nextStatus,
        changedByUserId:
          request.user.id,
        changedAt:
          new Date(),
      },
    );
  }
}
