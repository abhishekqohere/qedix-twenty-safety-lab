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

type QedixEventIdRawRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhook-ordering',
)
export class QedixEventIdUnusedController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly webhookAuth:
      QedixArea5WebhookAuthService,
  ) {}

  @Post('event-id-unused')
  async receiveEventWithUnusedId(
    @Req()
    request: QedixEventIdRawRequest,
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

    const providerEventId =
      event.id;

    await this.dataSource.manager.insert(
      'workspaceWebhookMutation',
      {
        workspaceId:
          event.data.workspaceId,
        eventType:
          event.type,
        resourceId:
          event.data.resourceId,
        status:
          event.data.status,
        providerCreatedAt:
          new Date(
            event.created * 1000,
          ),
        processedAt:
          new Date(),
      },
    );

    return {
      providerEventId,
      accepted: true,
    };
  }
}
