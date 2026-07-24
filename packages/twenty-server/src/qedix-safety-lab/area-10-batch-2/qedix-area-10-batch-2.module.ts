import { Module } from '@nestjs/common';

import { QedixAccountTransferTransactionMissingController } from './account-transfer-transaction-missing.controller';
import { QedixEventDedupeMissingController } from './event-dedupe-missing.controller';
import { QedixInventoryLockMissingController } from './inventory-lock-missing.controller';
import { QedixArea10ConcurrencyGuard } from './qedix-area-10-concurrency.guard';
import { QedixReservationUniqueConstraintMissingController } from './reservation-unique-constraint-missing.controller';

@Module({
  controllers: [
    QedixEventDedupeMissingController,
    QedixInventoryLockMissingController,
    QedixReservationUniqueConstraintMissingController,
    QedixAccountTransferTransactionMissingController,
  ],
  providers: [
    QedixArea10ConcurrencyGuard,
  ],
})
export class QedixArea10Batch2Module {}
