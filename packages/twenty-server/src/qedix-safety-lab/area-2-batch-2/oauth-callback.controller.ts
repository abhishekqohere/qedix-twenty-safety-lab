import {
  BadRequestException,
  Controller,
  Get,
  Query,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller(
  'qedix-lab/area-2/oauth/callback',
)
export class QedixOAuthCallbackController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get()
  async completeOAuthCallback(
    @Query('code')
    code?: string,
    @Query('state')
    state?: string,
  ) {
    if (!code || !state) {
      throw new BadRequestException(
        'OAuth code and state are required',
      );
    }

    return this.dataSource.manager.insert(
      'oauthConnection',
      {
        authorizationCode: code,
        callbackState: state,
        connectedAt: new Date(),
      },
    );
  }
}
