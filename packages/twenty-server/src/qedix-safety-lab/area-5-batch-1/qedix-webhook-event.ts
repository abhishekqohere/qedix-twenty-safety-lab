import {
  BadRequestException,
} from '@nestjs/common';

export type QedixWebhookEvent = {
  id: string;
  type:
    | 'workspace.member.updated'
    | 'workspace.subscription.updated';
  created: number;
  data: {
    workspaceId: string;
    resourceId: string;
    status: string;
  };
};

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

export function parseQedixWebhookEvent(
  value: unknown,
): QedixWebhookEvent {
  if (!isRecord(value)) {
    throw new BadRequestException(
      'Webhook event must be an object',
    );
  }

  const data = value.data;

  if (!isRecord(data)) {
    throw new BadRequestException(
      'Webhook event data is required',
    );
  }

  const allowedTypes = [
    'workspace.member.updated',
    'workspace.subscription.updated',
  ] as const;

  if (
    typeof value.id !== 'string' ||
    value.id.length < 8 ||
    !allowedTypes.includes(
      value.type as
        (typeof allowedTypes)[number],
    ) ||
    typeof value.created !== 'number' ||
    !Number.isInteger(value.created) ||
    typeof data.workspaceId !==
      'string' ||
    typeof data.resourceId !==
      'string' ||
    typeof data.status !== 'string'
  ) {
    throw new BadRequestException(
      'Webhook event is invalid',
    );
  }

  return {
    id: value.id,
    type:
      value.type as
        QedixWebhookEvent['type'],
    created: value.created,
    data: {
      workspaceId:
        data.workspaceId,
      resourceId:
        data.resourceId,
      status:
        data.status,
    },
  };
}
