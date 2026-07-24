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
  IsBoolean,
  IsString,
  IsUUID,
  Length,
} from 'class-validator';
import { DataSource } from 'typeorm';

import {
  QedixArea6MutationGuard,
  QedixArea6MutationRequest,
} from './qedix-area-6-mutation.guard';

class UpdateApiKeyInput {
  @IsUUID('4')
  apiKeyId!: string;

  @IsString()
  @Length(1, 100)
  label!: string;

  @IsBoolean()
  enabled!: boolean;
}

@Controller(
  'qedix-lab/area-6/api-key',
)
@UseGuards(QedixArea6MutationGuard)
@UsePipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }),
)
export class QedixRequestIdMutationController {
  constructor(
    private readonly dataSource: DataSource,
  ) {}

  @Patch()
  async updateApiKey(
    @Req()
    request: QedixArea6MutationRequest,
    @Body()
    input: UpdateApiKeyInput,
  ) {
    return this.dataSource.manager.update(
      'workspaceApiKey',
      {
        id: input.apiKeyId,
      },
      {
        label: input.label,
        enabled: input.enabled,
        changedByUserId:
          request.user.id,
        changedAt:
          new Date(),
      },
    );
  }
}