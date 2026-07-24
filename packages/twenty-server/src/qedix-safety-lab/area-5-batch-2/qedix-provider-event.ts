import {
  BadRequestException,
} from '@nestjs/common';

export type QedixArea5ProviderEvent = {
  id: string;
  type: string;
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

export function parseQedixArea5ProviderEvent(
  value: unknown,
): QedixArea5ProviderEvent {
  if (!isRecord(value)) {
    throw new BadRequestException(
      'Webhook event must be an object',
    );
  }

  const data =
    value.data;

  if (!isRecord(data)) {
    throw new BadRequestException(
      'Webhook event data is required',
    );
  }

  if (
    typeof value.id !== 'string' ||
    value.id.length < 8 ||
    typeof value.type !== 'string' ||
    value.type.length < 3 ||
    typeof value.created !== 'number' ||
    !Number.isInteger(value.created) ||
    typeof data.workspaceId !==
      'string' ||
    typeof data.resourceId !==
      'string' ||
    typeof data.status !==
      'string'
  ) {
    throw new BadRequestException(
      'Webhook event is invalid',
    );
  }

  return {
    id: value.id,
    type: value.type,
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
