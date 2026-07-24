import {
  Body,
  Controller,
  Headers,
  Post,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  parseQedixWebhookEvent,
} from './qedix-webhook-event';
import {
  QedixWebhookSignatureService,
} from './qedix-webhook-signature.service';

@Controller(
  'qedix-lab/area-5/webhooks',
)
export class QedixReconstructedBodyWebhookController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly signatures:
      QedixWebhookSignatureService,
  ) {}

  @Post('reconstructed-body')
  async receiveReconstructedBodyWebhook(
    @Headers('x-qedix-signature')
    signature: string | undefined,
    @Body()
    body: unknown,
  ) {
    const reconstructedBody =
      Buffer.from(
        JSON.stringify(body),
        'utf8',
      );

    this.signatures.verifyBody(
      reconstructedBody,
      signature,
    );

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
