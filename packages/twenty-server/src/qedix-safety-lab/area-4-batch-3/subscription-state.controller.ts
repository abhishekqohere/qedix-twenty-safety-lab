import {
  Body,
  Controller,
  IsIn,
  IsUUID,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea4BillingGuard,
  QedixArea4BillingRequest,
} from './qedix-area-4-billing.guard';

class ApplySubscriptionStateInput {
  @IsUUID('4')
  subscriptionId!: string;

  @IsIn([
    'trialing',
    'active',
    'past_due',
    'canceled',
  ])
  status!:
    | 'trialing'
    | 'active'
    | 'past_due'
    | 'canceled';
}

@Controller(
  'qedix-lab/area-4/subscription-state',
)
@UseGuards(QedixArea4BillingGuard)
export class QedixSubscriptionStateController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async applySubscriptionState(
    @Req()
    request: QedixArea4BillingRequest,
    @Body()
    input: ApplySubscriptionStateInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceSubscription',
      {
        id: input.subscriptionId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        status: input.status,
        changedByUserId:
          request.user.id,
        changedAt: new Date(),
      },
    );
  }
}
