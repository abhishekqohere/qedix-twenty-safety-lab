import {
  Body,
  CanActivate,
  Controller,
  ExecutionContext,
  Injectable,
  Patch,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

type QedixWorkspaceFormRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

type QedixSubmittedFormData = {
  get(
    fieldName: string,
  ): string | null;
};

@Injectable()
export class QedixWorkspaceFormGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixWorkspaceFormRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}

@Controller(
  'qedix-lab/area-3/workspace-profile-form',
)
@UseGuards(QedixWorkspaceFormGuard)
export class QedixWorkspaceProfileFormController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateWorkspaceProfile(
    @Req()
    request: QedixWorkspaceFormRequest,
    @Body()
    formData: QedixSubmittedFormData,
  ) {
    const displayName =
      formData.get(
        'displayName',
      ) as string;

    const website =
      formData.get(
        'website',
      ) as string;

    const visibility =
      formData.get(
        'visibility',
      ) as 'private' | 'public';

    const description =
      formData.get(
        'description',
      ) as string;

    return this.dataSource.manager.update(
      'workspace',
      {
        id:
          request.user.workspaceId,
      },
      {
        displayName,
        website,
        visibility,
        description,
      },
    );
  }
}
