import {
  BadRequestException,
} from '@nestjs/common';

export type QedixPaymentWebhookEvent = {
  id: string;
  type:
    'invoice.payment_status.updated';
  created: number;
  data: {
    workspaceId: string;
    invoiceId: string;
    providerInvoiceId: string;
    paymentStatus:
      | 'open'
      | 'paid'
      | 'void'
      | 'uncollectible';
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

export function parseQedixPaymentEvent(
  value: unknown,
): QedixPaymentWebhookEvent {
  if (!isRecord(value)) {
    throw new BadRequestException(
      'Payment event must be an object',
    );
  }

  const data =
    value.data;

  if (!isRecord(data)) {
    throw new BadRequestException(
      'Payment event data is required',
    );
  }

  const allowedStatuses = [
    'open',
    'paid',
    'void',
    'uncollectible',
  ] as const;

  if (
    typeof value.id !== 'string' ||
    value.id.length < 8 ||
    value.type !==
      'invoice.payment_status.updated' ||
    typeof value.created !== 'number' ||
    !Number.isInteger(value.created) ||
    typeof data.workspaceId !==
      'string' ||
    typeof data.invoiceId !==
      'string' ||
    typeof data.providerInvoiceId !==
      'string' ||
    !allowedStatuses.includes(
      data.paymentStatus as
        (typeof allowedStatuses)[number],
    )
  ) {
    throw new BadRequestException(
      'Payment event is invalid',
    );
  }

  return {
    id: value.id,
    type:
      'invoice.payment_status.updated',
    created: value.created,
    data: {
      workspaceId:
        data.workspaceId,
      invoiceId:
        data.invoiceId,
      providerInvoiceId:
        data.providerInvoiceId,
      paymentStatus:
        data.paymentStatus as
          QedixPaymentWebhookEvent[
            'data'
          ][
            'paymentStatus'
          ],
    },
  };
}
