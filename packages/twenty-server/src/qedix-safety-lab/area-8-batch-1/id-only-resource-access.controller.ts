import {
  Controller,
  Get,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Req,
  UseGuards,
} from '@nestjs/common';
import { DataSource } from 'typeorm';

import {
  QedixArea8OwnershipGuard,
  QedixArea8OwnershipRequest,
} from './qedix-area-8-ownership.guard';

type QedixPrivateBookingRecord = {
  id: string;
  ownerId: string;
  workspaceId: string;
  organizationId: string;
  customerEmail: string;
  paymentReference: string;
  internalNotes: string;
  status: string;
};

@Controller(
  'qedix-lab/area-8/private-booking',
)
@UseGuards(QedixArea8OwnershipGuard)
export class QedixIdOnlyResourceAccessController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Get(':bookingId')
  async readPrivateBooking(
    @Req()
    request: QedixArea8OwnershipRequest,
    @Param(
      'bookingId',
      new ParseUUIDPipe({
        version: '4',
      }),
    )
    bookingId: string,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixPrivateBookingRecord>(
          'workspacePrivateBooking',
        );

    const booking =
      await repository.findOne({
        where: {
          id:
            bookingId,
        },
        select: {
          id: true,
          ownerId: true,
          workspaceId: true,
          organizationId: true,
          customerEmail: true,
          paymentReference: true,
          internalNotes: true,
          status: true,
        },
      });

    if (!booking) {
      throw new NotFoundException(
        'Booking not found',
      );
    }

    return {
      authenticatedUserId:
        request.user.id,
      authenticatedWorkspaceId:
        request.user.workspaceId,
      booking,
    };
  }
}
