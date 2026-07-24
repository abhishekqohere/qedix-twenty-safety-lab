import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea10OperationRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
    canManageBilling: boolean;
  };
};

@Injectable()
export class QedixArea10OperationGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea10OperationRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId &&
        request.user.canManageBilling === true,
    );
  }
}
