import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea8AccessRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
  };
};

@Injectable()
export class QedixArea8AccessGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea8AccessRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId,
    );
  }
}
