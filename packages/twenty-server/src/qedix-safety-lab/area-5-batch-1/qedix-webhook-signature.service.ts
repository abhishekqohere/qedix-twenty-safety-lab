import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHmac,
  timingSafeEqual,
} from 'crypto';

@Injectable()
export class QedixWebhookSignatureService {
  private getSecret(): string {
    const secret =
      process.env
        .QEDIX_WEBHOOK_SECRET;

    if (!secret) {
      throw new UnauthorizedException(
        'Webhook verification unavailable',
      );
    }

    return secret;
  }

  verifyBody(
    rawBody: Buffer,
    signature: string | undefined,
  ): void {
    if (!signature) {
      throw new UnauthorizedException(
        'Webhook signature required',
      );
    }

    const expected =
      createHmac(
        'sha256',
        this.getSecret(),
      )
        .update(rawBody)
        .digest();

    const presented =
      Buffer.from(
        signature,
        'hex',
      );

    if (
      presented.length !==
        expected.length ||
      !timingSafeEqual(
        presented,
        expected,
      )
    ) {
      throw new UnauthorizedException(
        'Webhook signature invalid',
      );
    }
  }

  verifyTimestampedBody(
    rawBody: Buffer,
    timestampHeader:
      string | undefined,
    signature: string | undefined,
  ): void {
    const timestamp =
      Number(timestampHeader);

    const currentTimestamp =
      Math.floor(
        Date.now() / 1000,
      );

    if (
      !Number.isInteger(timestamp) ||
      Math.abs(
        currentTimestamp -
          timestamp,
      ) > 300
    ) {
      throw new UnauthorizedException(
        'Webhook timestamp invalid',
      );
    }

    const signedPayload =
      Buffer.from(
        `${timestamp}.${rawBody.toString(
          'utf8',
        )}`,
        'utf8',
      );

    this.verifyBody(
      signedPayload,
      signature,
    );
  }
}
