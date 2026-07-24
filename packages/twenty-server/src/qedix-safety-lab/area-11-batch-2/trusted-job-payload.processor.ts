import {
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea11Batch2Job,
} from './qedix-area-11-batch-2-queue';

type QedixTrustedRoleUpdatePayload = {
  memberId: string;
  workspaceId: string;
  organizationId: string;
  requestedByUserId: string;
  role:
    | 'member'
    | 'manager'
    | 'admin';
  accountEnabled: boolean;
};

@Injectable()
export class QedixTrustedJobPayloadProcessor {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async process(
    job: QedixArea11Batch2Job<unknown>,
  ) {
    const payload =
      job.data as QedixTrustedRoleUpdatePayload;

    return this.dataSource.manager.update(
      'workspaceMember',
      {
        id:
          payload.memberId,
        workspaceId:
          payload.workspaceId,
      },
      {
        role:
          payload.role,
        accountEnabled:
          payload.accountEnabled,
        changedByUserId:
          payload.requestedByUserId,
        changedAt:
          new Date(),
      },
    );
  }
}
