import { Transform } from 'class-transformer';
import { IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class CheckoutQuoteQueryDto {
  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString()
  @Matches(/^[A-Z]{2}$/)
  countryCode = 'TR';

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString()
  @MaxLength(80)
  @Matches(/^[A-Z0-9][A-Z0-9 _-]{0,79}$/)
  regionCode?: string;

  @IsOptional()
  @Transform(({ value }) => typeof value === 'string' ? value.trim().toUpperCase() : value)
  @IsString()
  @MaxLength(24)
  @Matches(/^[A-Z0-9][A-Z0-9 -]{0,23}$/)
  postalCode?: string;
}
