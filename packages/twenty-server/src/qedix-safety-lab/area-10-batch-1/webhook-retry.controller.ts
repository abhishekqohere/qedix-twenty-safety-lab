import {
  BadRequestException,
  Controller,
  Headers,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import {
  createHmac,
  timingSafeEqual,
} from 'crypto';
import { DataSource } from 'typeorm';

type QedixWebhookRawRequest =
  Request & {
    rawBody?: Buffer;
  };

type QedixRetryWebhookEvent = {
  id: string;
  type:
    'invoice.delivery.confirmed';
  created: number;
  data: {
    invoiceId: string;
    workspaceId: string;
  };
};

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function parseRetryWebhookEvent(
  rawBody: Buffer,
): QedixRetryWebhookEvent {
  const parsed: unknown =
    JSON.parse(
      rawBody.toString('utf8'),
    );

  if (!isRecord(parsed)) {
    throw new BadRequestException(
      'Webhook event must be an object',
    );
  }

  if (
    typeof parsed.id !== 'string' ||
    parsed.type !==
      'invoice.delivery.confirmed' ||
    typeof parsed.created !== 'number' ||
    !isRecord(parsed.data) ||
    typeof parsed.data.invoiceId !==
      'string' ||
    typeof parsed.data.workspaceId !==
      'string'
  ) {
    throw new BadRequestException(
      'Invalid webhook event',
    );
  }

  return {
    id:
      parsed.id,
    type:
      'invoice.delivery.confirmed',
    created:
      parsed.created,
    data: {
      invoiceId:
        parsed.data.invoiceId,
      workspaceId:
        parsed.data.workspaceId,
    },
  };
}

@Controller(
  'qedix-lab/area-10/provider-webhook',
)
export class QedixWebhookRetryController {
  private readonly signingSecret =
    'qedix-area-10-webhook-secret';

  constructor(
    private readonly dataSource: DataSource,
  ) {}

  private verifySignature(
    timestampHeader: string | undefined,
    signatureHeader: string | undefined,
    rawBody: Buffer,
  ): void {
    if (
      !timestampHeader ||
      !signatureHeader
    ) {
      throw new UnauthorizedException(
        'Missing webhook signature',
      );
    }

    const timestamp =
      Number(timestampHeader);

    if (
      !Number.isFinite(timestamp) ||
      Math.abs(
        Date.now() -
          timestamp * 1000,
      ) >
        5 * 60 * 1000
    ) {
      throw new UnauthorizedException(
        'Webhook timestamp outside tolerance',
      );
    }

    const expected =
      Buffer.from(
        createHmac(
          'sha256',
          this.signingSecret,
        )
          .update(timestampHeader)
          .update('.')
          .update(rawBody)
          .digest('hex'),
        'hex',
      );

    const provided =
      Buffer.from(
        signatureHeader,
        'hex',
      );

    if (
      expected.length !==
        provided.length ||
      !timingSafeEqual(
        expected,
        provided,
      )
    ) {
      throw new UnauthorizedException(
        'Invalid webhook signature',
      );
    }
  }

  @Post()
  async processWebhook(
    @Req()
    request: QedixWebhookRawRequest,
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

    this.verifySignature(
      timestampHeader,
      signatureHeader,
      request.rawBody,
    );

    const event =
      parseRetryWebhookEvent(
        request.rawBody,
      );

    const result =
      await this.dataSource.manager.update(
        'workspaceInvoice',
        {
          id:
            event.data.invoiceId,
          workspaceId:
            event.data.workspaceId,
        },
        {
          deliveryStatus:
            'confirmed',
          deliveryConfirmationCount:
            () =>
              'delivery_confirmation_count + 1',
          lastDeliveryEventId:
            event.id,
          providerEventCreatedAt:
            new Date(
              event.created * 1000,
            ),
          updatedAt:
            new Date(),
        },
      );

    return {
      providerEventId:
        event.id,
      invoiceId:
        event.data.invoiceId,
      result,
    };
  }
}
