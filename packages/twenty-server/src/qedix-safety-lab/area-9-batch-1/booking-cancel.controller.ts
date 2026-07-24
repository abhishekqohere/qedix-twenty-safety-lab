import {
  Body,
  Controller,
  Patch,
  Req,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea9StateGuard,
  QedixArea9StateRequest,
} from './qedix-area-9-state.guard';

class CancelBookingInput {
  @IsUUID('4')
  bookingId!: string;

  @IsString()
  @Length(3, 300)
  reason!: string;
}

@Controller(
  'qedix-lab/area-9/booking',
)
@UseGuards(QedixArea9StateGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixBookingCancelController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch('cancel')
  async cancelBooking(
    @Req()
    request: QedixArea9StateRequest,
    @Body()
    input: CancelBookingInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceBooking',
      {
        id:
          input.bookingId,
        workspaceId:
          request.user.workspaceId,
      },
      {
        status:
          'cancelled',
        cancellationReason:
          input.reason,
        cancelledByUserId:
          request.user.id,
        cancelledAt:
          new Date(),
      },
    );
  }
}
