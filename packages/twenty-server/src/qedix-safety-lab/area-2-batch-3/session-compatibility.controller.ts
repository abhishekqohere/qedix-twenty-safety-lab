import {
  Controller,
  Get,
  Headers,
  Query,
  UnauthorizedException,
} from '@nestjs/common';
import {
  JwtPayload,
  verify,
} from 'jsonwebtoken';
import { DataSource } from 'typeorm';

type QedixWorkspaceSummaryRecord = {
  id: string;
  ownerId: string;
  displayName: string;
};

@Controller(
  'qedix-lab/area-2/session-compatibility',
)
export class QedixSessionCompatibilityController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get('workspace')
  async readWorkspaceSummary(
    @Headers('authorization')
    authorization: string | undefined,
    @Query('legacyUserId')
    legacyUserId: string | undefined,
  ) {
    const bearerToken =
      authorization?.replace(
        /^Bearer\s+/i,
        '',
      );

    const verificationSecret =
      process.env
        .QEDIX_ACCESS_TOKEN_SECRET;

    let authenticatedUserId:
      | string
      | undefined;

    if (
      bearerToken &&
      verificationSecret
    ) {
      try {
        const payload = verify(
          bearerToken,
          verificationSecret,
          {
            algorithms: [
              'HS256',
            ],
          },
        ) as JwtPayload;

        authenticatedUserId =
          typeof payload.sub === 'string'
            ? payload.sub
            : undefined;
      } catch {
        authenticatedUserId =
          undefined;
      }
    }

    if (!authenticatedUserId) {
      authenticatedUserId =
        legacyUserId;
    }

    if (!authenticatedUserId) {
      throw new UnauthorizedException(
        'User identity is required',
      );
    }

    return this.dataSource.manager
      .getRepository<QedixWorkspaceSummaryRecord>(
        'workspace',
      )
      .findOne({
        where: {
          ownerId:
            authenticatedUserId,
        },
        select: {
          id: true,
          ownerId: true,
          displayName: true,
        },
      });
  }
}
