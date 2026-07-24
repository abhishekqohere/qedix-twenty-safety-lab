import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea9StateRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
    canManageOperations: boolean;
  };
};

@Injectable()
export class QedixArea9StateGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea9StateRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId &&
        request.user.canManageOperations === true,
    );
  }
}
