import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea9PaymentRequest = {
  user: {
    id: string;
    workspaceId: string;
    organizationId: string;
    canManageBilling: boolean;
  };
};

@Injectable()
export class QedixArea9PaymentGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea9PaymentRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId &&
        request.user.organizationId &&
        request.user.canManageBilling === true,
    );
  }
}
