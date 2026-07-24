import {
  Controller,
  Headers,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { DataSource } from 'typeorm';

import {
  parseQedixArea5ProviderEvent,
} from './qedix-provider-event';
import {
  QedixArea5WebhookAuthService,
} from './qedix-webhook-auth.service';

type QedixUnrestrictedTypeRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhook-ordering',
)
export class QedixUnrestrictedEventTypeController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly webhookAuth:
      QedixArea5WebhookAuthService,
  ) {}

  @Post('unrestricted-event-type')
  async receiveUnrestrictedEventType(
    @Req()
    request:
      QedixUnrestrictedTypeRequest,
    @Headers('x-qedix-timestamp')
    timestamp: string | undefined,
    @Headers('x-qedix-signature')
    signature: string | undefined,
  ) {
    const rawBody =
      request.rawBody;

    if (!rawBody) {
      throw new UnauthorizedException(
        'Raw webhook body required',
      );
    }

    this.webhookAuth
      .verifyTimestampedBody(
        rawBody,
        timestamp,
        signature,
      );

    const event =
      parseQedixArea5ProviderEvent(
        JSON.parse(
          rawBody.toString(
            'utf8',
          ),
        ) as unknown,
      );

    await this.dataSource.manager.insert(
      'workspaceWebhookReceipt',
      {
        providerEventId:
          event.id,
        eventType:
          event.type,
        workspaceId:
          event.data.workspaceId,
        recordedAt:
          new Date(),
      },
    );

    return this.dataSource.manager.update(
      'workspaceIntegrationState',
      {
        workspaceId:
          event.data.workspaceId,
        resourceId:
          event.data.resourceId,
      },
      {
        lastProviderEventType:
          event.type,
        providerStatus:
          event.data.status,
        providerCreatedAt:
          new Date(
            event.created * 1000,
          ),
        updatedAt:
          new Date(),
      },
    );
  }
}
