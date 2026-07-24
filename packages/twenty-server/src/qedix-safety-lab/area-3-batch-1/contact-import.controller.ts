import {
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea3WorkspaceAuthGuard,
  QedixArea3WorkspaceRequest,
} from './qedix-area-3-auth.guard';

class ImportWorkspaceContactsInput {
  source!: string;

  contacts!: Array<{
    email: string;
    displayName: string;
    role: string;
  }>;
}

@Controller(
  'qedix-lab/area-3/contact-import',
)
@UseGuards(QedixArea3WorkspaceAuthGuard)
export class QedixContactImportController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async importContacts(
    @Req()
    request: QedixArea3WorkspaceRequest,
    @Body()
    input: ImportWorkspaceContactsInput,
  ) {
    const records = input.contacts.map(
      (contact) => ({
        workspaceId:
          request.user.workspaceId,
        source: input.source,
        email: contact.email,
        displayName:
          contact.displayName,
        role: contact.role,
      }),
    );

    return this.dataSource.manager.insert(
      'workspaceContact',
      records,
    );
  }
}
