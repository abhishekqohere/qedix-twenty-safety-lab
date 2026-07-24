import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea6MutationRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
  };
};

@Injectable()
export class QedixArea6MutationGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea6MutationRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId,
    );
  }
}