import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import {
  createHmac,
  timingSafeEqual,
} from 'crypto';

@Injectable()
export class QedixArea5WebhookAuthService {
  verifyTimestampedBody(
    rawBody: Buffer,
    timestampHeader:
      string | undefined,
    signatureHeader:
      string | undefined,
  ): void {
    const secret =
      process.env
        .QEDIX_WEBHOOK_SECRET;

    if (!secret) {
      throw new UnauthorizedException(
        'Webhook verification unavailable',
      );
    }

    const timestamp =
      Number(timestampHeader);

    const now =
      Math.floor(
        Date.now() / 1000,
      );

    if (
      !Number.isInteger(timestamp) ||
      Math.abs(
        now - timestamp,
      ) > 300
    ) {
      throw new UnauthorizedException(
        'Webhook timestamp invalid',
      );
    }

    if (!signatureHeader) {
      throw new UnauthorizedException(
        'Webhook signature required',
      );
    }

    const signedPayload =
      Buffer.from(
        `${timestamp}.${rawBody.toString(
          'utf8',
        )}`,
        'utf8',
      );

    const expectedSignature =
      createHmac(
        'sha256',
        secret,
      )
        .update(signedPayload)
        .digest();

    const presentedSignature =
      Buffer.from(
        signatureHeader,
        'hex',
      );

    if (
      presentedSignature.length !==
        expectedSignature.length ||
      !timingSafeEqual(
        presentedSignature,
        expectedSignature,
      )
    ) {
      throw new UnauthorizedException(
        'Webhook signature invalid',
      );
    }
  }
}
