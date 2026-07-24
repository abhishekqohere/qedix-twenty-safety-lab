import {
  BadRequestException,
  Controller,
  Headers,
  Post,
  Req,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  DataSource,
  EntityManager,
} from 'typeorm';

import {
  parseQedixFinalStateEvent,
  QedixFinalStateWebhookAuthService,
} from './qedix-final-state-webhook';

type QedixFinalStateRawRequest =
  Request & {
    rawBody?: Buffer;
  };

type QedixFinalStateReceipt = {
  id: string;
  providerEventId: string;
  invoiceId: string;
  workspaceId: string;
  receivedAt: Date;
};

@Controller(
  'qedix-lab/area-9/final-state-webhook',
)
export class QedixRepeatedFinalStateWebhookController {
  constructor(
    private readonly dataSource: DataSource,
    private readonly webhookAuth:
      QedixFinalStateWebhookAuthService,
  ) {}

  private findReceipt(
    manager: EntityManager,
    providerEventId: string,
  ) {
    return manager
      .getRepository<QedixFinalStateReceipt>(
        'workspaceFinalStateReceipt',
      )
      .findOne({
        where: {
          providerEventId,
        },
      });
  }

  @Post()
  async processFinalState(
    @Req()
    request: QedixFinalStateRawRequest,
    @Headers('x-qedix-timestamp')
    timestampHeader:
      string | undefined,
    @Headers('x-qedix-signature')
    signatureHeader:
      string | undefined,
  ) {
    if (!request.rawBody) {
      throw new BadRequestException(
        'Raw webhook body is required',
      );
    }

    this.webhookAuth
      .verifyRawBody(
        timestampHeader,
        signatureHeader,
        request.rawBody,
      );

    const event =
      parseQedixFinalStateEvent(
        request.rawBody,
      );

    return this.dataSource.transaction(
      async (
        manager,
      ) => {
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
          'workspaceFinalStateReceipt',
          {
            providerEventId:
              event.id,
            invoiceId:
              event.data.invoiceId,
            workspaceId:
              event.data.workspaceId,
            receivedAt:
              new Date(),
          },
        );

        const result =
          await manager.update(
            'workspaceInvoice',
            {
              id:
                event.data.invoiceId,
              workspaceId:
                event.data.workspaceId,
            },
            {
              status:
                'finalized',
              finalizedAt:
                new Date(
                  event.created *
                    1000,
                ),
              finalizationCount:
                () =>
                  'finalization_count + 1',
              lastFinalizationEventId:
                event.id,
              providerEventCreatedAt:
                new Date(
                  event.created *
                    1000,
                ),
              updatedAt:
                new Date(),
            },
          );

        return {
          duplicate: false,
          providerEventId:
            event.id,
          invoiceId:
            event.data.invoiceId,
          result,
        };
      },
    );
  }
}
