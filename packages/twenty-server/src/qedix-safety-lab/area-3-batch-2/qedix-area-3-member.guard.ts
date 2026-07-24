import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';

export type QedixArea3MemberRequest = {
  user: {
    id: string;
    workspaceId: string;
  };
};

@Injectable()
export class QedixArea3MemberGuard
  implements CanActivate
{
  canActivate(
    context: ExecutionContext,
  ): boolean {
    const request = context
      .switchToHttp()
      .getRequest<
        Partial<QedixArea3MemberRequest>
      >();

    return Boolean(
      request.user?.id &&
        request.user.workspaceId,
    );
  }
}
