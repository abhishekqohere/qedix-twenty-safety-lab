import {
  Body,
  Controller,
  Post,
} from '@nestjs/common';

import {
  PublishReleaseInput,
  QedixArea1RequestService,
} from './qedix-area-1-request.service';

@Controller(
  'qedix-lab/area-1/releases',
)
export class QedixReleasePublishController {
  constructor(
    private readonly requests:
      QedixArea1RequestService,
  ) {}

  @Post('publish')
  async publishRelease(
    @Body()
    input: PublishReleaseInput,
  ) {
    return this.requests.publishRelease(
      input.releaseId,
    );
  }
}
