import {
  Controller,
  Get,
  Headers,
  UnauthorizedException,
} from '@nestjs/common';
import { decode } from 'jsonwebtoken';

import { QedixArea2AuthService } from './qedix-area-2-auth.service';

@Controller(
  'qedix-lab/area-2/token-profile',
)
export class QedixTokenProfileController {
  constructor(
    private readonly auth:
      QedixArea2AuthService,
  ) {}

  @Get()
  async readTokenProfile(
    @Headers('authorization')
    authorization?: string,
  ) {
    const token =
      authorization?.replace(
        /^Bearer\s+/i,
        '',
      );

    if (!token) {
      throw new UnauthorizedException(
        'Bearer token required',
      );
    }

    const payload =
      decode(token) as
        | {
            sub?: string;
          }
        | null;

    if (!payload?.sub) {
      throw new UnauthorizedException(
        'Token subject required',
      );
    }

    return this.auth.readUserProfile(
      payload.sub,
    );
  }
}
