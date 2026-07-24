import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import {
  CreateDraftInput,
  QedixArea1RequestService,
} from './qedix-area-1-request.service';

@Controller(
  'qedix-lab/area-1/drafts',
)
export class QedixDraftCreateController {
  constructor(
    private readonly requests:
      QedixArea1RequestService,
  ) {}

  @Post()
  async createDraft(
    @Body()
    input: CreateDraftInput,
  ) {
    return this.requests.createDraft(
      input.title,
    );
  }
}
