import {
  Body,
  Controller,
  Patch,
} from '@nestjs/common';

import {
  QedixArea2AuthService,
  UpdatePreferenceInput,
} from './qedix-area-2-auth.service';

@Controller(
  'qedix-lab/area-2/user-preference',
)
export class QedixUserPreferenceController {
  constructor(
    private readonly auth:
      QedixArea2AuthService,
  ) {}

  @Patch()
  async updateUserPreference(
    @Body()
    input: UpdatePreferenceInput,
  ) {
    return this.auth.updateUserPreference(
      input.userId,
      input.theme,
    );
  }
}
