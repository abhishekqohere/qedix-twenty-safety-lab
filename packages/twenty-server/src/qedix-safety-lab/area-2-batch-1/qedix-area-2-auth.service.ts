import { Injectable } from '@nestjs/common';
import {
  IsIn,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

type QedixUserProfileRecord = {
  id: string;
  displayName: string;
  email: string;
};

export class WorkspaceExportInput {
  @IsUUID('4')
  workspaceId!: string;

  @IsIn([
    'csv',
    'json',
  ])
  format!: 'csv' | 'json';
}

export class UpdatePreferenceInput {
  @IsUUID('4')
  userId!: string;

  @IsIn([
    'light',
    'dark',
  ])
  theme!: 'light' | 'dark';
}

export class IssueSessionCookieInput {
  @IsString()
  @Length(16, 500)
  sessionId!: string;
}

@Injectable()
export class QedixArea2AuthService {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async readUserProfile(
    userId: string,
  ) {
    return this.dataSource.manager
      .getRepository<QedixUserProfileRecord>(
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

  async createWorkspaceExport(
    workspaceId: string,
    format: 'csv' | 'json',
    presentedToken: string,
  ) {
    return this.dataSource.manager.insert(
      'workspaceExportRequest',
      {
        workspaceId,
        format,
        presentedToken,
        requestedAt: new Date(),
      },
    );
  }

  async updateUserPreference(
    userId: string,
    theme: 'light' | 'dark',
  ) {
    return this.dataSource.manager.update(
      'user',
      {
        id: userId,
      },
      {
        theme,
      },
    );
  }
}
