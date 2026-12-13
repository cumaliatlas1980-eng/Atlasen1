import { IsBoolean, IsISO31661Alpha2, IsOptional, IsString, IsUUID, MaxLength, Matches } from 'class-validator';

export class CreateCustomerAddressDto {
  @IsOptional() @IsString() @MaxLength(80)
  label?: string;

  @IsString() @MaxLength(100)
  firstName!: string;

  @IsString() @MaxLength(100)
  lastName!: string;

  @IsOptional() @IsString() @MaxLength(32) @Matches(/^\+?[0-9(). -]{7,32}$/)
  phone?: string;

  @IsISO31661Alpha2()
  countryCode!: string;

  @IsString() @MaxLength(120)
  city!: string;

  @IsOptional() @IsString() @MaxLength(120)
  district?: string;

  @IsOptional() @IsString() @MaxLength(24)
  postalCode?: string;

  @IsString() @MaxLength(255)
  addressLine1!: string;

  @IsOptional() @IsString() @MaxLength(255)
  addressLine2?: string;

  @IsOptional() @IsString() @MaxLength(40) @Matches(/^[A-Za-z0-9 .\-/]{1,40}$/)
  taxNumber?: string;

  @IsOptional() @IsBoolean()
  isDefault?: boolean;
}

export class UpdateCustomerAddressDto {
  @IsOptional() @IsString() @MaxLength(80)
  label?: string;
  @IsOptional() @IsString() @MaxLength(100)
  firstName?: string;
  @IsOptional() @IsString() @MaxLength(100)
  lastName?: string;
  @IsOptional() @IsString() @MaxLength(32) @Matches(/^\+?[0-9(). -]{7,32}$/)
  phone?: string;
  @IsOptional() @IsISO31661Alpha2()
  countryCode?: string;
  @IsOptional() @IsString() @MaxLength(120)
  city?: string;
  @IsOptional() @IsString() @MaxLength(120)
  district?: string;
  @IsOptional() @IsString() @MaxLength(24)
  postalCode?: string;
  @IsOptional() @IsString() @MaxLength(255)
  addressLine1?: string;
  @IsOptional() @IsString() @MaxLength(255)
  addressLine2?: string;
  @IsOptional() @IsString() @MaxLength(40) @Matches(/^[A-Za-z0-9 .\-/]{1,40}$/)
  taxNumber?: string;
  @IsOptional() @IsBoolean()
  isDefault?: boolean;
}

export class ReturnEligibleOrdersQueryDto {
  @IsOptional() @IsUUID('4')
  cursor?: string;
}
