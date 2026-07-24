import {
  BadRequestException,
  Controller,
  Headers,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import {
  DataSource,
  EntityManager,
} from 'typeorm';

import {
  QedixArea5WebhookAuthService,
} from './qedix-webhook-auth.service';

type QedixTrustedIntegrationEvent = {
  id: string;
  type:
    'workspace.integration.updated';
  created: number;
  data: {
    workspaceId: string;
    integrationId: string;
    enabled: boolean;
    displayName: string;
    settings:
      Record<string, unknown>;
  };
};

type QedixWebhookReceipt = {
  id: string;
  providerEventId: string;
};

type QedixPayloadRawRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhook-processing',
)
export class QedixTrustedPayloadWebhookController {
  constructor(
    private readonly dataSource:
      DataSource,
    private readonly webhookAuth:
      QedixArea5WebhookAuthService,
  ) {}

  private async findReceipt(
    manager: EntityManager,
    providerEventId: string,
  ) {
    return manager
      .getRepository<QedixWebhookReceipt>(
        'workspaceWebhookReceipt',
      )
      .findOne({
        where: {
          providerEventId,
        },
        select: {
          id: true,
          providerEventId: true,
        },
      });
  }

  @Post('trusted-payload')
  async receiveTrustedPayload(
    @Req()
    request: QedixPayloadRawRequest,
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
      JSON.parse(
        rawBody.toString(
          'utf8',
        ),
      ) as QedixTrustedIntegrationEvent;

    if (
      event.type !==
      'workspace.integration.updated'
    ) {
      throw new BadRequestException(
        'Unsupported event type',
      );
    }

    return this.dataSource.transaction(
      async (manager) => {
        const existingReceipt =
          await this.findReceipt(
            manager,
            event.id,
          );

        if (existingReceipt) {
          return {
            duplicate: true,
            providerEventId:
              event.id,
          };
        }

        await manager.insert(
          'workspaceWebhookReceipt',
          {
            providerEventId:
              event.id,
            eventType:
              event.type,
            workspaceId:
              event.data.workspaceId,
            receivedAt:
              new Date(),
          },
        );

        return manager.update(
          'workspaceIntegration',
          {
            id:
              event.data.integrationId,
            workspaceId:
              event.data.workspaceId,
          },
          {
            enabled:
              event.data.enabled,
            displayName:
              event.data.displayName,
            settings:
              event.data.settings,
            providerCreatedAt:
              new Date(
                event.created * 1000,
              ),
            updatedAt:
              new Date(),
          },
        );
      },
    );
  }
}
