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

type QedixBeforeDedupeRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhook-ordering',
)
export class QedixBeforeDedupeController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly webhookAuth:
      QedixArea5WebhookAuthService,
  ) {}

  @Post('before-dedupe')
  async receiveBeforeDedupe(
    @Req()
    request: QedixBeforeDedupeRequest,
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

    const invoiceUpdate =
      await this.dataSource.manager.update(
        'workspaceInvoice',
        {
          id:
            event.data.resourceId,
          workspaceId:
            event.data.workspaceId,
        },
        {
          paymentStatus:
            event.data.status,
          providerUpdatedAt:
            new Date(
              event.created * 1000,
            ),
          updatedAt:
            new Date(),
        },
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

    return invoiceUpdate;
  }
}
