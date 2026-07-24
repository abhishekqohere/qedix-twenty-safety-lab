import { Module } from '@nestjs/common';

import { QedixMissingOptimisticConcurrencyController } from './missing-optimistic-concurrency.controller';
import { QedixMissingTransactionController } from './missing-transaction.controller';
import { QedixMissingUniqueConstraintController } from './missing-unique-constraint.controller';
import { QedixArea6DatabaseGuard } from './qedix-area-6-database.guard';
import { QedixUnsafeUpsertController } from './unsafe-upsert.controller';

@Module({
  controllers: [
    QedixMissingTransactionController,
    QedixMissingOptimisticConcurrencyController,
    QedixMissingUniqueConstraintController,
    QedixUnsafeUpsertController,
  ],
  providers: [
    QedixArea6DatabaseGuard,
  ],
})
export class QedixArea6Batch3Module {}
