import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea4WorkspaceRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

@Injectable()
export class QedixArea4WorkspaceGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea4WorkspaceRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}
