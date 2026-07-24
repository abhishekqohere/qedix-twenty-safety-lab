import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  parseQedixWebhookEvent,
} from './qedix-webhook-event';

@Controller(
  'qedix-lab/area-5/webhooks',
)
export class QedixUnsignedWebhookController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post('unsigned')
  async receiveUnsignedWebhook(
    @Body()
    body: unknown,
  ) {
    const event =
      parseQedixWebhookEvent(
        body,
      );

    return this.dataSource.manager.insert(
      'workspaceWebhookMutation',
      {
        providerEventId:
          event.id,
        workspaceId:
          event.data.workspaceId,
        eventType:
          event.type,
        resourceId:
          event.data.resourceId,
        status:
          event.data.status,
        processedAt:
          new Date(),
      },
    );
  }
}
