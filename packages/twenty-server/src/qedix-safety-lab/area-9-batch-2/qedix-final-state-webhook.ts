import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHmac,
  timingSafeEqual,
} from 'crypto';

export type QedixFinalStateWebhookEvent = {
  id: string;
  type:
    'invoice.finalized';
  created: number;
  data: {
    invoiceId: string;
    workspaceId: string;
    organizationId: string;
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

export function parseQedixFinalStateEvent(
  rawBody: Buffer,
): QedixFinalStateWebhookEvent {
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
      'invoice.finalized' ||
    typeof parsed.created !== 'number' ||
    !isRecord(parsed.data) ||
    typeof parsed.data.invoiceId !==
      'string' ||
    typeof parsed.data.workspaceId !==
      'string' ||
    typeof parsed.data.organizationId !==
      'string'
  ) {
    throw new BadRequestException(
      'Invalid final-state webhook event',
    );
  }

  return {
    id:
      parsed.id,
    type:
      'invoice.finalized',
    created:
      parsed.created,
    data: {
      invoiceId:
        parsed.data.invoiceId,
      workspaceId:
        parsed.data.workspaceId,
      organizationId:
        parsed.data.organizationId,
    },
  };
}

@Injectable()
export class QedixFinalStateWebhookAuthService {
  private readonly signingSecret =
    'qedix-area-9-final-state-secret';

  verifyRawBody(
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
        'Webhook timestamp is outside tolerance',
      );
    }

    const expectedHex =
      createHmac(
        'sha256',
        this.signingSecret,
      )
        .update(timestampHeader)
        .update('.')
        .update(rawBody)
        .digest('hex');

    const expected =
      Buffer.from(
        expectedHex,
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
}
