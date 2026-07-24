import {
  Controller,
  Get,
  NotFoundException,
  Query,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { IsEmail } from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea7AccessRequest,
  QedixArea7TenantGuard,
} from './qedix-area-7-access.guard';

type QedixMemberInviteRecord = {
  id: string;
  email: string;
  workspaceId: string;
  organizationId: string;
  role: string;
  inviteToken: string;
  expiresAt: Date;
};

class MemberInviteLookupQuery {
  @IsEmail()
  email!: string;
}

@Controller(
  'qedix-lab/area-7/member-invites',
)
@UseGuards(QedixArea7TenantGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixMemberInviteLookupController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get('lookup')
  async lookupMemberInvite(
    @Req()
    request: QedixArea7AccessRequest,
    @Query()
    query: MemberInviteLookupQuery,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixMemberInviteRecord>(
          'workspaceMemberInvite',
        );

    const invite =
      await repository.findOne({
        where: {
          email:
            query.email,
        },
        select: {
          id: true,
          email: true,
          workspaceId: true,
          organizationId: true,
          role: true,
          inviteToken: true,
          expiresAt: true,
        },
      });

    if (!invite) {
      throw new NotFoundException(
        'Member invite not found',
      );
    }

    return {
      authenticatedWorkspaceId:
        request.user.workspaceId,
      authenticatedOrganizationId:
        request.user.organizationId,
      invite,
    };
  }
}
