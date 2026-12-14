import {
  ArrayMaxSize,
  IsArray,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

const httpsUrlOptions = { require_protocol: true, protocols: ['https'] };

export class ApplyDesignerProfileDto {
  @IsString() @Matches(/^[a-zA-Z0-9][a-zA-Z0-9_-]{2,39}$/)
  handle!: string;

  @IsString() @MinLength(2) @MaxLength(120)
  displayName!: string;

  @IsOptional() @IsString() @MaxLength(120)
  brandName?: string;

  @IsOptional() @IsString() @MaxLength(1_500)
  bio?: string;

  @IsOptional() @IsString() @MaxLength(120)
  city?: string;

  @IsOptional() @IsUrl(httpsUrlOptions) @MaxLength(512)
  portfolioUrl?: string;

  @IsOptional() @IsUrl(httpsUrlOptions) @MaxLength(512)
  instagramUrl?: string;

  @IsOptional() @IsUrl(httpsUrlOptions) @MaxLength(512)
  websiteUrl?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(12) @IsString({ each: true })
  specialties?: string[];
}

export class CreateDesignerSubmissionDto {
  @IsString() @MinLength(3) @MaxLength(180)
  title!: string;

  @IsString() @Matches(/^[a-zA-Z0-9_-]{2,80}$/)
  categoryCode!: string;

  @IsString() @MinLength(10) @MaxLength(500)
  shortDescription!: string;

  @IsString() @MinLength(30) @MaxLength(10_000)
  description!: string;

  @IsOptional() @IsString() @MaxLength(5_000)
  story?: string;

  @IsOptional() @IsString() @MaxLength(500)
  intendedUse?: string;

  @IsOptional() @IsString() @MaxLength(500)
  targetAudience?: string;

  @IsOptional() @IsString() @MaxLength(2_000)
  materialProposal?: string;

  @IsOptional() @IsString() @MaxLength(5_000)
  technicalNotes?: string;

  @IsOptional() @Matches(/^[1-9]\d{0,17}$/)
  proposedPriceMinor?: string;

  @IsOptional() @IsIn(['TRY'])
  proposedCurrency?: string;
}

export class UpdateDesignerSubmissionDto {
  @IsOptional() @IsString() @MinLength(3) @MaxLength(180)
  title?: string;

  @IsOptional() @IsString() @Matches(/^[a-zA-Z0-9_-]{2,80}$/)
  categoryCode?: string;

  @IsOptional() @IsString() @MinLength(10) @MaxLength(500)
  shortDescription?: string;

  @IsOptional() @IsString() @MinLength(30) @MaxLength(10_000)
  description?: string;

  @IsOptional() @IsString() @MaxLength(5_000)
  story?: string;

  @IsOptional() @IsString() @MaxLength(500)
  intendedUse?: string;

  @IsOptional() @IsString() @MaxLength(500)
  targetAudience?: string;

  @IsOptional() @IsString() @MaxLength(2_000)
  materialProposal?: string;

  @IsOptional() @IsString() @MaxLength(5_000)
  technicalNotes?: string;

  @IsOptional() @Matches(/^[1-9]\d{0,17}$/)
  proposedPriceMinor?: string | null;

  @IsOptional() @IsIn(['TRY'])
  proposedCurrency?: string | null;
}


export class ReviewDesignerApplicationDto {
  @IsIn(['APPROVE', 'REJECT'])
  decision!: 'APPROVE' | 'REJECT';

  @IsString() @MinLength(5) @MaxLength(1_500)
  note!: string;
}

export class ReviewDesignerSubmissionDto {
  @IsIn(['APPROVE', 'REQUEST_CHANGES', 'REJECT'])
  decision!: 'APPROVE' | 'REQUEST_CHANGES' | 'REJECT';

  @IsString() @MinLength(5) @MaxLength(1_500)
  note!: string;
}
