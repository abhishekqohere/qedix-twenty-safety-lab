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

type QedixBeforeVerificationRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhook-ordering',
)
export class QedixBeforeVerificationController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly webhookAuth:
      QedixArea5WebhookAuthService,
  ) {}

  @Post('before-verification')
  async receiveBeforeVerification(
    @Req()
    request:
      QedixBeforeVerificationRequest,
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

    const event =
      parseQedixArea5ProviderEvent(
        JSON.parse(
          rawBody.toString(
            'utf8',
          ),
        ) as unknown,
      );

    const mutation =
      await this.dataSource.manager.insert(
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

    this.webhookAuth
      .verifyTimestampedBody(
        rawBody,
        timestamp,
        signature,
      );

    return mutation;
  }
}
