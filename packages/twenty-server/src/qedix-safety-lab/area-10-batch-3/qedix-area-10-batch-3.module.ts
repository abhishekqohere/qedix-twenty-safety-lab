import { Module } from '@nestjs/common';

import { QedixConcurrentBookingConflictController } from './concurrent-booking-conflict.controller';
import { QedixArea10FinalGuard } from './qedix-area-10-final.guard';
import { QedixQuotaReadModifyWriteController } from './quota-read-modify-write.controller';
import { QedixWalletDoubleSpendController } from './wallet-double-spend.controller';

@Module({
  controllers: [
    QedixQuotaReadModifyWriteController,
    QedixConcurrentBookingConflictController,
    QedixWalletDoubleSpendController,
  ],
  providers: [
    QedixArea10FinalGuard,
  ],
})
export class QedixArea10Batch3Module {}
