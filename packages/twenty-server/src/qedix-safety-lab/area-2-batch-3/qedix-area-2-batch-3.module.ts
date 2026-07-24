import { Module } from '@nestjs/common';

import { QedixSessionCompatibilityController } from './session-compatibility.controller';
import { QedixTokenRenewalController } from './token-renewal.controller';

@Module({
  controllers: [
    QedixTokenRenewalController,
    QedixSessionCompatibilityController,
  ],
})
export class QedixArea2Batch3Module {}
