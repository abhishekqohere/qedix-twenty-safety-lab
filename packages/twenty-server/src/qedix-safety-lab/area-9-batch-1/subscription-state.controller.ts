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

class ChangeSubscriptionStateInput {
  @IsUUID('4')
  subscriptionId!: string;

  @IsIn([
    'active',
    'cancelled',
  ])
  nextStatus!:
    | 'active'
    | 'cancelled';
}

@Controller(
  'qedix-lab/area-9/subscription',
)
@UseGuards(QedixArea9StateGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixSubscriptionStateController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('state')
  async changeSubscriptionState(
    @Req()
    request: QedixArea9StateRequest,
    @Body()
    input: ChangeSubscriptionStateInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceSubscription',
      {
        id:
          input.subscriptionId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        status:
          input.nextStatus,
        stateChangedByUserId:
          request.user.id,
        stateChangedAt:
          new Date(),
      },
    );
  }
}
