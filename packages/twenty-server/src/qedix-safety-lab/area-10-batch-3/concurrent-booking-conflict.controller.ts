import {
  Body,
  ConflictException,
  Controller,
  Post,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsISO8601,
  IsUUID,
} from 'class-validator';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';

import {
  QedixArea10FinalGuard,
  QedixArea10FinalRequest,
} from './qedix-area-10-final.guard';

type QedixBookingSlotRecord = {
  id: string;
  workspaceId: string;
  organizationId: string;
  resourceId: string;
  startsAt: Date;
  endsAt: Date;
  status: string;
};

class CreateResourceBookingInput {
  @IsUUID('4')
  resourceId!: string;

  @IsISO8601()
  startsAt!: string;

  @IsISO8601()
  endsAt!: string;
}

@Controller(
  'qedix-lab/area-10/resource-booking',
)
@UseGuards(QedixArea10FinalGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixConcurrentBookingConflictController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async createBooking(
    @Req()
    request: QedixArea10FinalRequest,
    @Body()
    input: CreateResourceBookingInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixBookingSlotRecord>(
          'workspaceResourceBooking',
        );

    const startsAt =
      new Date(
        input.startsAt,
      );

    const endsAt =
      new Date(
        input.endsAt,
      );

    if (
      endsAt.getTime() <=
      startsAt.getTime()
    ) {
      throw new ConflictException(
        'Booking end must be after start',
      );
    }

    const conflictingBooking =
      await repository.findOne({
        where: {
          workspaceId:
            request.user.workspaceId,
          resourceId:
            input.resourceId,
          startsAt,
          endsAt,
          status:
            'confirmed',
        },
      });

    if (conflictingBooking) {
      throw new ConflictException(
        'Resource is already booked',
      );
    }

    return this.dataSource.manager.insert(
      'workspaceResourceBooking',
      {
        id:
          randomUUID(),
        workspaceId:
          request.user.workspaceId,
        organizationId:
          request.user.organizationId,
        resourceId:
          input.resourceId,
        startsAt,
        endsAt,
        status:
          'confirmed',
        bookedByUserId:
          request.user.id,
        createdAt:
          new Date(),
      },
    );
  }
}
