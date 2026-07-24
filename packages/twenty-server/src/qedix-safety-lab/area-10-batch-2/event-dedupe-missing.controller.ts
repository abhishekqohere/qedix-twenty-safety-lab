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

type QedixMeterWebhookRequest =
  Request & {
    rawBody?: Buffer;
  };

type QedixMeterWebhookEvent = {
  id: string;
  type:
    'usage.metered';
  created: number;
  data: {
    meterId: string;
    workspaceId: string;
    units: number;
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

function parseMeterWebhookEvent(
  rawBody: Buffer,
): QedixMeterWebhookEvent {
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
      'usage.metered' ||
    typeof parsed.created !== 'number' ||
    !isRecord(parsed.data) ||
    typeof parsed.data.meterId !==
      'string' ||
    typeof parsed.data.workspaceId !==
      'string' ||
    typeof parsed.data.units !==
      'number' ||
    !Number.isInteger(
      parsed.data.units,
    ) ||
    parsed.data.units <= 0
  ) {
    throw new BadRequestException(
      'Invalid usage webhook event',
    );
  }

  return {
    id:
      parsed.id,
    type:
      'usage.metered',
    created:
      parsed.created,
    data: {
      meterId:
        parsed.data.meterId,
      workspaceId:
        parsed.data.workspaceId,
      units:
        parsed.data.units,
    },
  };
}

@Controller(
  'qedix-lab/area-10/usage-webhook',
)
export class QedixEventDedupeMissingController {
  private readonly signingSecret =
    'qedix-area-10-meter-secret';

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
  async processMeterEvent(
    @Req()
    request: QedixMeterWebhookRequest,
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
      parseMeterWebhookEvent(
        request.rawBody,
      );

    const result =
      await this.dataSource.manager.update(
        'workspaceUsageMeter',
        {
          id:
            event.data.meterId,
          workspaceId:
            event.data.workspaceId,
        },
        {
          lastReportedUnits:
            event.data.units,
          appliedEventCount:
            () =>
              'applied_event_count + 1',
          lastProviderEventId:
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
      meterId:
        event.data.meterId,
      result,
    };
  }
}
