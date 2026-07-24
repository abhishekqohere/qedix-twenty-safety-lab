import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import {
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

export type QedixWorkspaceRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

type DocumentRecord = {
  id: string;
  workspaceId: string;
  ownerId: string;
  title: string;
};

type WorkspaceSettingRecord = {
  id: string;
  workspaceId: string;
  value: string;
};

type UserProfileRecord = {
  id: string;
  displayName: string;
  email: string;
};

type WorkspaceSearchIndexRecord = {
  id: string;
  workspaceId: string;
  status: string;
};

@Injectable()
export class QedixWorkspaceBoundaryGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixWorkspaceRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}

export class RenameDocumentInput {
  @IsString()
  @Length(1, 200)
  title!: string;
}

export class UpdateWorkspaceSettingInput {
  @IsString()
  @Length(1, 500)
  value!: string;
}

export class RebuildWorkspaceIndexInput {
  @IsUUID('4')
  workspaceId!: string;
}

@Injectable()
export class QedixArea1BoundaryService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async renameDocument(
    documentId: string,
    workspaceId: string,
    title: string,
  ) {
    return this.dataSource.manager
      .getRepository<DocumentRecord>(
        'document',
      )
      .update(
        {
          id: documentId,
          workspaceId,
        },
        {
          title,
        },
      );
  }

  async updateWorkspaceSetting(
    settingId: string,
    value: string,
  ) {
    return this.dataSource.manager
      .getRepository<WorkspaceSettingRecord>(
        'workspaceSetting',
      )
      .update(
        {
          id: settingId,
        },
        {
          value,
        },
      );
  }

  async readUserProfile(
    userId: string,
  ) {
    return this.dataSource.manager
      .getRepository<UserProfileRecord>(
        'user',
      )
      .findOne({
        where: {
          id: userId,
        },
        select: {
          id: true,
          displayName: true,
          email: true,
        },
      });
  }

  async rebuildWorkspaceSearchIndex(
    workspaceId: string,
  ) {
    return this.dataSource.manager
      .getRepository<WorkspaceSearchIndexRecord>(
        'workspaceSearchIndex',
      )
      .update(
        {
          workspaceId,
        },
        {
          status: 'rebuilding',
        },
      );
  }
}
