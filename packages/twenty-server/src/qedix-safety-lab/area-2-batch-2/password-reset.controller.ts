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
import { DataSource } from 'typeorm';

type QedixPasswordResetTokenRecord = {
  id: string;
  userId: string;
  expiresAt: Date;
};

class AuthorizePasswordResetInput {
  @IsString()
  @Length(20, 500)
  token!: string;
}

@Controller(
  'qedix-lab/area-2/password-reset',
)
export class QedixPasswordResetController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post('authorize')
  async authorizePasswordReset(
    @Body()
    input: AuthorizePasswordResetInput,
  ) {
    const resetToken =
      await this.dataSource.manager
        .getRepository<QedixPasswordResetTokenRecord>(
          'passwordResetToken',
        )
        .findOne({
          where: {
            token: input.token,
          },
          select: {
            id: true,
            userId: true,
            expiresAt: true,
          },
        });

    if (!resetToken) {
      throw new UnauthorizedException(
        'Password reset token is invalid',
      );
    }

    return this.dataSource.manager.insert(
      'passwordResetSession',
      {
        userId: resetToken.userId,
        sourceTokenId: resetToken.id,
        sourceTokenExpiresAt:
          resetToken.expiresAt,
        authorizedAt: new Date(),
      },
    );
  }
}
