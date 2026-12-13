import { IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

export class PaytrNotificationDto {
  @IsString()
  @Matches(/^[A-Za-z0-9]{1,64}$/)
  merchant_oid!: string;

  @IsString()
  @IsIn(['success', 'failed'])
  status!: 'success' | 'failed';

  @IsString()
  @Matches(/^\d{1,16}$/)
  total_amount!: string;

  @IsString()
  @Matches(/^[A-Za-z0-9+/]{43}=$/)
  hash!: string;

  @IsOptional() @IsString() @IsIn(['card', 'eft'])
  payment_type?: string;

  @IsOptional() @IsString() @IsIn(['TL', 'TRY', 'USD', 'EUR', 'GBP', 'RUB'])
  currency?: string;

  @IsOptional() @IsString() @Matches(/^\d{1,16}$/)
  payment_amount?: string;

  @IsOptional() @IsString() @IsIn(['0', '1'])
  test_mode?: string;

  @IsOptional() @IsString() @MaxLength(20)
  failed_reason_code?: string;

  @IsOptional() @IsString() @MaxLength(1000)
  failed_reason_msg?: string;
}
