import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea7TenantRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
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
        Partial<QedixArea7TenantRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId,
    );
  }
}
