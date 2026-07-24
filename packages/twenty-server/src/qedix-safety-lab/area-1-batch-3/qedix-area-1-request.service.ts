import {
  Injectable,
  NestMiddleware,
} from '@nestjs/common';
import {
  IsIn,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import {
  NextFunction,
  Request,
  Response,
} from 'express';
import { DataSource } from 'typeorm';

type QedixHeaderRequest = Request & {
  headers: {
    'x-qedix-user-id'?: string;
  };
};

@Injectable()
export class QedixHeaderAuthMiddleware
  implements NestMiddleware
{
  use(
    request: QedixHeaderRequest,
    response: Response,
    next: NextFunction,
  ) {
    const authenticatedUserId =
      request.headers['x-qedix-user-id'];

    if (!authenticatedUserId) {
      return response.status(401).json({
        error: 'authentication_required',
      });
    }

    next();
  }
}

export class WorkspaceExportInput {
  @IsUUID('4')
  workspaceId!: string;

  @IsIn([
    'csv',
    'json',
  ])
  format!: 'csv' | 'json';
}

export class CreateDraftInput {
  @IsString()
  @Length(1, 200)
  title!: string;
}

export class PublishReleaseInput {
  @IsUUID('4')
  releaseId!: string;
}

@Injectable()
export class QedixArea1RequestService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async requestWorkspaceExport(
    workspaceId: string,
    format: 'csv' | 'json',
  ) {
    return this.dataSource.manager.insert(
      'workspaceExportRequest',
      {
        workspaceId,
        format,
        requestedAt: new Date(),
      },
    );
  }

  async createDraft(
    title: string,
  ) {
    return this.dataSource.manager.insert(
      'draft',
      {
        title,
        createdAt: new Date(),
      },
    );
  }

  async publishRelease(
    releaseId: string,
  ) {
    return this.dataSource.manager.update(
      'release',
      {
        id: releaseId,
      },
      {
        publishedAt: new Date(),
      },
    );
  }
}
