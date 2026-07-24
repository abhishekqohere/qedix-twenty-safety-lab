import {
  Body,
  Controller,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  IsString,
  Length,
} from 'class-validator';
import { Response } from 'express';
import { DataSource } from 'typeorm';

type QedixMagicLinkRecord = {
  userId: string;
  expiresAt: Date;
  usedAt: Date | null;
};

class ConsumeMagicLinkInput {
  @IsString()
  @Length(20, 500)
  token!: string;
}

@Controller(
  'qedix-lab/area-2/magic-link',
)
export class QedixMagicLinkController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post('consume')
  async consumeMagicLink(
    @Body()
    input: ConsumeMagicLinkInput,
    @Res({
      passthrough: true,
    })
    response: Response,
  ) {
    const magicLink =
      await this.dataSource.manager
        .getRepository<QedixMagicLinkRecord>(
          'magicLinkToken',
        )
        .findOne({
          where: {
            token: input.token,
          },
          select: {
            userId: true,
            expiresAt: true,
            usedAt: true,
          },
        });

    if (
      !magicLink ||
      magicLink.expiresAt <= new Date()
    ) {
      throw new UnauthorizedException(
        'Magic link is invalid',
      );
    }

    response.cookie(
      'qedix_session_user',
      magicLink.userId,
      {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
      },
    );

    return {
      signedIn: true,
      previousUseRecorded:
        Boolean(magicLink.usedAt),
    };
  }
}
