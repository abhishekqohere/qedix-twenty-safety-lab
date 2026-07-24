import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea7AccessRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
    isAdmin: boolean;
  };
};

@Injectable()
export class QedixArea7TenantGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea7AccessRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId,
    );
  }
}

@Injectable()
export class QedixArea7AdminGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea7AccessRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId &&
        request.user.isAdmin === true,
    );
  }
}
