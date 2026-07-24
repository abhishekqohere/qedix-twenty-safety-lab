import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';

import { QedixDraftCreateController } from './draft-create.controller';
import {
  QedixArea1RequestService,
  QedixHeaderAuthMiddleware,
} from './qedix-area-1-request.service';
import { QedixReleasePublishController } from './release-publish.controller';
import { QedixWorkspaceExportController } from './workspace-export.controller';

@Module({
  controllers: [
    QedixWorkspaceExportController,
    QedixDraftCreateController,
    QedixReleasePublishController,
  ],
  providers: [
    QedixArea1RequestService,
    QedixHeaderAuthMiddleware,
  ],
})
export class QedixArea1Batch3Module
  implements NestModule
{
  configure(
    consumer: MiddlewareConsumer,
  ) {
    consumer
      .apply(QedixHeaderAuthMiddleware)
      .exclude({
        path:
          'qedix-lab/area-1/workspace-export',
        method: RequestMethod.POST,
      })
      .forRoutes(
        QedixWorkspaceExportController,
      );
  }
}
