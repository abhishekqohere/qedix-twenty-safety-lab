import {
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
  parseQedixPaymentEvent,
} from './qedix-payment-event';
import {
  QedixArea5WebhookAuthService,
} from './qedix-webhook-auth.service';

type QedixPaymentReceipt = {
  id: string;
  providerEventId: string;
};

type QedixPaymentRawRequest =
  Request & {
    rawBody?: Buffer;
  };

@Controller(
  'qedix-lab/area-5/webhook-processing',
)
export class QedixPaymentStateWebhookController {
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
      .getRepository<QedixPaymentReceipt>(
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

  @Post('payment-state')
  async receivePaymentState(
    @Req()
    request: QedixPaymentRawRequest,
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
      parseQedixPaymentEvent(
        JSON.parse(
          rawBody.toString(
            'utf8',
          ),
        ) as unknown,
      );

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
            providerCreatedAt:
              new Date(
                event.created * 1000,
              ),
            receivedAt:
              new Date(),
          },
        );

        return manager.update(
          'workspaceInvoice',
          {
            id:
              event.data.invoiceId,
            workspaceId:
              event.data.workspaceId,
          },
          {
            providerInvoiceId:
              event.data.providerInvoiceId,
            paymentStatus:
              event.data.paymentStatus,
            paidAt:
              event.data.paymentStatus ===
              'paid'
                ? new Date()
                : null,
            providerUpdatedAt:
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
