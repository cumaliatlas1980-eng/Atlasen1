import { IsBoolean } from 'class-validator';

export class UpdateConsentDto {
  @IsBoolean()
  analytics!: boolean;

  @IsBoolean()
  personalization!: boolean;

  @IsBoolean()
  marketing!: boolean;
}
