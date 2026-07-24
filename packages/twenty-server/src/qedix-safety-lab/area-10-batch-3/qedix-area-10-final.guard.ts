import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea10FinalRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
    canManageOperations: boolean;
  };
};

@Injectable()
export class QedixArea10FinalGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea10FinalRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId &&
        request.user.canManageOperations === true,
    );
  }
}
