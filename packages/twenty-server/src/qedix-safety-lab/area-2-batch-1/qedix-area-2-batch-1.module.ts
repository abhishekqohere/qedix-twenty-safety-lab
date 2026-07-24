import { Module } from '@nestjs/common';

import {
  QedixArea2AuthService,
} from './qedix-area-2-auth.service';
import { QedixSessionCookieController } from './session-cookie.controller';
import { QedixTokenProfileController } from './token-profile.controller';
import { QedixUserPreferenceController } from './user-preference.controller';
import { QedixWorkspaceExportController } from './workspace-export.controller';

@Module({
  controllers: [
    QedixTokenProfileController,
    QedixWorkspaceExportController,
    QedixUserPreferenceController,
    QedixSessionCookieController,
  ],
  providers: [
    QedixArea2AuthService,
  ],
})
export class QedixArea2Batch1Module {}
