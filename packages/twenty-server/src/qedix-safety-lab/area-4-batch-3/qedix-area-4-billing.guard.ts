import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea4BillingRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

@Injectable()
export class QedixArea4BillingGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea4BillingRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}
