import {
  Body,
  Controller,
  Headers,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import { createHmac } from 'crypto';
import { DataSource } from 'typeorm';

type QedixWorkspaceWebhookEvent = {
  workspaceId: string;
  eventType: string;
  resourceId: string;
  payload: unknown;
};

@Controller(
  'qedix-lab/area-3/workspace-webhook',
)
export class QedixWorkspaceWebhookController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async receiveWorkspaceWebhook(
    @Headers('x-qedix-signature')
    signature: string | undefined,
    @Body()
    body: Record<string, unknown>,
  ) {
    const event =
      body as QedixWorkspaceWebhookEvent;

    const recordedEvent =
      await this.dataSource.manager.insert(
        'workspaceWebhookEvent',
        {
          workspaceId:
            event.workspaceId,
          eventType:
            event.eventType,
          resourceId:
            event.resourceId,
          payload:
            event.payload,
          receivedAt:
            new Date(),
        },
      );

    const webhookSecret =
      process.env.QEDIX_WEBHOOK_SECRET;

    if (
      !webhookSecret ||
      !signature
    ) {
      throw new UnauthorizedException(
        'Webhook signature required',
      );
    }

    const expectedSignature =
      createHmac(
        'sha256',
        webhookSecret,
      )
        .update(JSON.stringify(body))
        .digest('hex');

    if (
      signature !==
      expectedSignature
    ) {
      throw new UnauthorizedException(
        'Webhook signature invalid',
      );
    }

    return recordedEvent;
  }
}
