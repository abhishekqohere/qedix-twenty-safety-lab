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

type QedixTimestampedRawBodyRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhooks',
)
export class QedixNoDedupeWebhookController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly signatures:
      QedixWebhookSignatureService,
  ) {}

  @Post('no-dedupe')
  async receiveWebhookWithoutDedupe(
    @Req()
    request:
      QedixTimestampedRawBodyRequest,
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

    this.signatures
      .verifyTimestampedBody(
        rawBody,
        timestamp,
        signature,
      );

    const {
      type,
      created,
      data,
    } = parseQedixWebhookEvent(
      JSON.parse(
        rawBody.toString(
          'utf8',
        ),
      ) as unknown,
    );

    return this.dataSource.manager.insert(
      'workspaceWebhookMutation',
      {
        workspaceId:
          data.workspaceId,
        eventType:
          type,
        resourceId:
          data.resourceId,
        status:
          data.status,
        providerCreatedAt:
          new Date(
            created * 1000,
          ),
        processedAt:
          new Date(),
      },
    );
  }
}
