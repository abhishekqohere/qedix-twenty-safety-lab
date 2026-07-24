import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea6WorkspaceRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
  };
};

@Injectable()
export class QedixArea6WorkspaceGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea6WorkspaceRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId,
    );
  }
}
