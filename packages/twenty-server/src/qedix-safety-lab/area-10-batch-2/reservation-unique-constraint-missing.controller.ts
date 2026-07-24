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
  QedixArea10ConcurrencyGuard,
  QedixArea10ConcurrencyRequest,
} from './qedix-area-10-concurrency.guard';

type QedixReservationRecord = {
  id: string;
  workspaceId: string;
  resourceId: string;
  startsAt: Date;
  status: string;
};

class CreateReservationInput {
  @IsUUID('4')
  resourceId!: string;

  @IsISO8601()
  startsAt!: string;
}

@Controller(
  'qedix-lab/area-10/reservation',
)
@UseGuards(QedixArea10ConcurrencyGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixReservationUniqueConstraintMissingController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Post()
  async createReservation(
    @Req()
    request: QedixArea10ConcurrencyRequest,
    @Body()
    input: CreateReservationInput,
  ) {
    const repository =
      this.dataSource.manager
        .getRepository<QedixReservationRecord>(
          'workspaceReservation',
        );

    const startsAt =
      new Date(
        input.startsAt,
      );

    const existing =
      await repository.findOne({
        where: {
          workspaceId:
            request.user.workspaceId,
          resourceId:
            input.resourceId,
          startsAt,
          status:
            'active',
        },
      });

    if (existing) {
      throw new ConflictException(
        'Reservation already exists',
      );
    }

    return this.dataSource.manager.insert(
      'workspaceReservation',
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
        status:
          'active',
        createdByUserId:
          request.user.id,
        createdAt:
          new Date(),
      },
    );
  }
}
