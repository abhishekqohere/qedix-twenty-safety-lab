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
  parseQedixWebhookEvent,
} from './qedix-webhook-event';
import {
  QedixWebhookSignatureService,
} from './qedix-webhook-signature.service';

type QedixRawBodyRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhooks',
)
export class QedixReplayableWebhookController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly signatures:
      QedixWebhookSignatureService,
  ) {}

  @Post('replayable')
  async receiveReplayableWebhook(
    @Req()
    request: QedixRawBodyRequest,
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

    this.signatures.verifyBody(
      rawBody,
      signature,
    );

    const event =
      parseQedixWebhookEvent(
        JSON.parse(
          rawBody.toString(
            'utf8',
          ),
        ) as unknown,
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
        providerCreatedAt:
          new Date(
            event.created * 1000,
          ),
        processedAt:
          new Date(),
      },
    );
  }
}
