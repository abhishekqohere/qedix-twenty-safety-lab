import {
  Body,
  ConflictException,
  Controller,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6DatabaseGuard,
  QedixArea6DatabaseRequest,
} from './qedix-area-6-database.guard';

type QedixWorkspaceSlugAlias = {
  id: string;
  workspaceId: string;
  slug: string;
};

class CreateWorkspaceSlugAliasInput {
  @IsString()
  @Length(3, 80)
  @Matches(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
  )
  slug!: string;
}

@Controller(
  'qedix-lab/area-6/slug-alias',
)
@UseGuards(QedixArea6DatabaseGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixMissingUniqueConstraintController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async createSlugAlias(
    @Req()
    request: QedixArea6DatabaseRequest,
    @Body()
    input: CreateWorkspaceSlugAliasInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixWorkspaceSlugAlias>(
          'workspaceSlugAlias',
        );

    const existing =
      await repository.findOne({
        where: {
          workspaceId:
            request.user.workspaceId,
          slug:
            input.slug,
        },
      });

    if (existing) {
      throw new ConflictException(
        'Slug alias already exists',
      );
    }

    return this.dataSource.manager.insert(
      'workspaceSlugAlias',
      {
        workspaceId:
          request.user.workspaceId,
        organizationId:
          request.user.organizationId,
        slug:
          input.slug,
        createdByUserId:
          request.user.id,
        createdAt:
          new Date(),
      },
    );
  }
}
