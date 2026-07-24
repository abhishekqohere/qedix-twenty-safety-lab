import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea4PaymentRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

@Injectable()
export class QedixArea4PaymentGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea4PaymentRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}
