import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource, In } from 'typeorm';

export type QedixAuthenticatedWorkspaceRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

@Injectable()
export class QedixWorkspaceAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context
      .switchToHttp()
      .getRequest<Partial<QedixAuthenticatedWorkspaceRequest>>();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}

export class RenameWorkspaceInput {
  @IsString()
  @Length(1, 100)
  name!: string;
}

export class ArchiveWorkspaceInput {
  @IsString()
  @Length(1, 500)
  reason!: string;
}

export class DeleteWorkspaceLinksInput {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(50)
  @IsUUID('4', {
    each: true,
  })
  linkIds!: string[];
}

@Injectable()
export class QedixArea1MutationService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async renameProject(
    projectId: string,
    name: string,
  ) {
    return this.dataSource.manager.update(
      'workspace',
      {
        id: projectId,
      },
      {
        displayName: name,
      },
    );
  }

  async archiveWorkspace(
    workspaceId: string,
    reason: string,
  ) {
    return this.dataSource.manager.update(
      'workspace',
      {
        id: workspaceId,
      },
      {
        deletedAt: new Date(),
        archiveReason: reason,
      },
    );
  }

  async deleteWorkspaceLinks(
    workspaceId: string,
    linkIds: string[],
  ) {
    return this.dataSource.manager.delete(
      'link',
      {
        workspaceId,
        id: In(linkIds),
      },
    );
  }
}
