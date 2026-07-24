import { Module } from '@nestjs/common';

import { QedixMissingDedupeKeyProcessor } from './missing-dedupe-key.processor';
import {
  QedixArea11FinalNotificationClient,
} from './qedix-area-11-final-queue';
import { QedixRepeatedSideEffectProcessor } from './repeated-side-effect.processor';

@Module({
  providers: [
    QedixArea11FinalNotificationClient,
    QedixMissingDedupeKeyProcessor,
    QedixRepeatedSideEffectProcessor,
  ],
  exports: [
    QedixMissingDedupeKeyProcessor,
    QedixRepeatedSideEffectProcessor,
  ],
})
export class QedixArea11Batch3Module {}
