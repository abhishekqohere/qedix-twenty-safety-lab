import { Module } from '@nestjs/common';

import { QedixAccountEmailController } from './account-email.controller';
import { QedixMagicLinkController } from './magic-link.controller';
import { QedixOAuthCallbackController } from './oauth-callback.controller';
import { QedixPasswordResetController } from './password-reset.controller';

@Module({
  controllers: [
    QedixAccountEmailController,
    QedixOAuthCallbackController,
    QedixMagicLinkController,
    QedixPasswordResetController,
  ],
})
export class QedixArea2Batch2Module {}
