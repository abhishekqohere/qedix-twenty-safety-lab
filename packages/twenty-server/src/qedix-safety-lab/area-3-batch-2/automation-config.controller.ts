import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea3MemberGuard,
  QedixArea3MemberRequest,
} from './qedix-area-3-member.guard';

type AutomationConfiguration = {
  trigger: string;
  enabled: boolean;
  actions: Array<
    Record<string, unknown>
  >;
};

@Controller(
  'qedix-lab/area-3/automation-config',
)
@UseGuards(QedixArea3MemberGuard)
export class QedixAutomationConfigController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async saveAutomationConfig(
    @Req()
    request: QedixArea3MemberRequest,
    @Body()
    input: unknown,
  ) {
    const configuration =
      input as AutomationConfiguration;

    return this.dataSource.manager.insert(
      'workspaceAutomation',
      {
        workspaceId:
          request.user.workspaceId,
        trigger:
          configuration.trigger,
        enabled:
          configuration.enabled,
        actions:
          configuration.actions,
        rawConfiguration:
          JSON.stringify(input),
      },
    );
  }
}
