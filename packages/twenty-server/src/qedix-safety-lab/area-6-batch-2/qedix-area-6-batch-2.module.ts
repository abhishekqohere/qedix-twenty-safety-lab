import { Module } from '@nestjs/common';

import { QedixArea6MutationGuard } from './qedix-area-6-mutation.guard';
import { QedixRawSqlController } from './raw-sql.controller';
import { QedixReadModifyWriteController } from './read-modify-write.controller';
import { QedixRequestIdMutationController } from './request-id-mutation.controller';
import { QedixUnsafeWhereController } from './unsafe-where.controller';

@Module({
  controllers: [
    QedixRequestIdMutationController,
    QedixUnsafeWhereController,
    QedixRawSqlController,
    QedixReadModifyWriteController,
  ],
  providers: [
    QedixArea6MutationGuard,
  ],
})
export class QedixArea6Batch2Module {}