import { IsIn, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';
import { Type } from 'class-transformer';

const PRICE_PATTERN = /^(0|[1-9]\d{0,8})(?:\.[0-9]{1,2})?$/;
const FACET_PATTERN = /^[^<>\u0000-\u001f\u007f]{1,80}$/;

export class CatalogQueryDto {
  @IsOptional() @IsString() @MaxLength(100)
  q?: string;

  @IsOptional() @IsString() @MaxLength(180) @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/)
  category?: string;

  @IsOptional() @IsString() @MaxLength(32) @Matches(FACET_PATTERN)
  size?: string;

  @IsOptional() @IsString() @MaxLength(32) @Matches(FACET_PATTERN)
  color?: string;

  @IsOptional() @IsString() @MaxLength(80) @Matches(FACET_PATTERN)
  material?: string;

  @IsOptional() @IsString() @MaxLength(12) @Matches(PRICE_PATTERN)
  minPrice?: string;

  @IsOptional() @IsString() @MaxLength(12) @Matches(PRICE_PATTERN)
  maxPrice?: string;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(10_000)
  page?: number;

  @IsOptional() @Type(() => Number) @IsInt() @Min(1) @Max(48)
  pageSize?: number;

  @IsOptional() @IsString() @IsIn(['newest', 'name-asc', 'name-desc'])
  sort?: 'newest' | 'name-asc' | 'name-desc';

  @IsOptional() @IsString() @Matches(/^[A-Z]{2}$/)
  market?: string;

  @IsOptional() @IsString() @Matches(/^[A-Z]{3}$/)
  currency?: string;
}
