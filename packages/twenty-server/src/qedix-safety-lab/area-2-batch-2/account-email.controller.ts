import {
  Body,
  Controller,
  IsEmail,
  Post,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { DataSource } from 'typeorm';

type QedixSessionRequest = Request & {
  cookies?: {
    qedix_session_user?: string;
  };
};

class UpdateAccountEmailInput {
  @IsEmail()
  email!: string;
}

@Controller(
  'qedix-lab/area-2/account-email',
)
export class QedixAccountEmailController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async updateAccountEmail(
    @Req()
    request: QedixSessionRequest,
    @Body()
    input: UpdateAccountEmailInput,
  ) {
    const authenticatedUserId =
      request.cookies
        ?.qedix_session_user;

    if (!authenticatedUserId) {
      throw new UnauthorizedException(
        'Session required',
      );
    }

    return this.dataSource.manager.update(
      'user',
      {
        id: authenticatedUserId,
      },
      {
        email: input.email,
      },
    );
  }
}
