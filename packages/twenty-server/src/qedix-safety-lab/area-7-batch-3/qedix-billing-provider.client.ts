import {
  Injectable,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

export type QedixProviderPaymentIntent = {
  id: string;
  customerId: string;
  invoiceId: string;
  workspaceId: string;
  organizationId: string;
  amount: number;
  currency: string;
  status: string;
};

@Injectable()
export class QedixArea7BillingProviderClient {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  async retrievePaymentIntent(
    paymentIntentId: string,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixProviderPaymentIntent>(
          'providerPaymentIntent',
        );

    return repository.findOne({
      where: {
        id:
          paymentIntentId,
      },
      select: {
        id: true,
        customerId: true,
        invoiceId: true,
        workspaceId: true,
        organizationId: true,
        amount: true,
        currency: true,
        status: true,
      },
    });
  }
}
