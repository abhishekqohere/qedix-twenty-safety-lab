import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea10ConcurrencyRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
    canManageOperations: boolean;
  };
};

@Injectable()
export class QedixArea10ConcurrencyGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea10ConcurrencyRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId &&
        request.user.canManageOperations === true,
    );
  }
}
