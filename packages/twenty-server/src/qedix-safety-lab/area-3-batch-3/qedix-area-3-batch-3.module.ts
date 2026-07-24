import { Module } from '@nestjs/common';

import {
  QedixWorkspaceFormGuard,
  QedixWorkspaceProfileFormController,
} from './workspace-profile-form.controller';
import { QedixWorkspaceWebhookController } from './workspace-webhook.controller';

@Module({
  controllers: [
    QedixWorkspaceWebhookController,
    QedixWorkspaceProfileFormController,
  ],
  providers: [
    QedixWorkspaceFormGuard,
  ],
})
export class QedixArea3Batch3Module {}
