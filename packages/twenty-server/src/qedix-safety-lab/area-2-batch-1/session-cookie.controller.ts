import {
  Body,
  Controller,
  Post,
  Res,
} from '@nestjs/common';
import { Response } from 'express';

import { IssueSessionCookieInput } from './qedix-area-2-auth.service';

@Controller(
  'qedix-lab/area-2/session-cookie',
)
export class QedixSessionCookieController {
  @Post()
  issueSessionCookie(
    @Body()
    input: IssueSessionCookieInput,
    @Res({
      passthrough: true,
    })
    response: Response,
  ) {
    response.cookie(
      'qedix_session',
      input.sessionId,
      {
        httpOnly: false,
        secure: false,
        sameSite: 'none',
        maxAge:
          30 * 24 * 60 * 60 * 1000,
      },
    );

    return {
      sessionCreated: true,
    };
  }
}
