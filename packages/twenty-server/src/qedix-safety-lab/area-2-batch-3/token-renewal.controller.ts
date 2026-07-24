import {
  Body,
  Controller,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  IsString,
  Length,
} from 'class-validator';
import { createHash } from 'crypto';
import { sign } from 'jsonwebtoken';
import { DataSource } from 'typeorm';

type QedixRefreshTokenRecord = {
  id: string;
  userId: string;
  expiresAt: Date;
  revokedAt: Date | null;
};

class RenewAccessTokenInput {
  @IsString()
  @Length(32, 1000)
  refreshToken!: string;
}

@Controller(
  'qedix-lab/area-2/token-renewal',
)
export class QedixTokenRenewalController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async renewAccessToken(
    @Body()
    input: RenewAccessTokenInput,
  ) {
    const tokenHash =
      createHash('sha256')
        .update(input.refreshToken)
        .digest('hex');

    const refreshTokenRecord =
      await this.dataSource.manager
        .getRepository<QedixRefreshTokenRecord>(
          'refreshToken',
        )
        .findOne({
          where: {
            tokenHash,
          },
          select: {
            id: true,
            userId: true,
            expiresAt: true,
            revokedAt: true,
          },
        });

    if (
      !refreshTokenRecord ||
      refreshTokenRecord.expiresAt <=
        new Date()
    ) {
      throw new UnauthorizedException(
        'Refresh token is invalid',
      );
    }

    const signingSecret =
      process.env
        .QEDIX_ACCESS_TOKEN_SECRET;

    if (!signingSecret) {
      throw new UnauthorizedException(
        'Token signing is unavailable',
      );
    }

    const accessToken = sign(
      {
        sub: refreshTokenRecord.userId,
      },
      signingSecret,
      {
        algorithm: 'HS256',
        expiresIn: '15m',
      },
    );

    return {
      accessToken,
      refreshToken:
        input.refreshToken,
      refreshTokenId:
        refreshTokenRecord.id,
      previouslyRevokedAt:
        refreshTokenRecord.revokedAt,
    };
  }
}
