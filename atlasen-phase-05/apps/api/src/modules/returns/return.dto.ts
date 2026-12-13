import { ArrayMaxSize, ArrayMinSize, IsArray, IsIn, IsInt, IsOptional, IsString, IsUUID, Max, MaxLength, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { RETURN_ITEM_CONDITIONS, RETURN_REASON_CODES, RETURN_RESOLUTION_PREFERENCES } from './return.policy';

export class CreateReturnLineDto {
  @IsUUID()
  orderItemId!: string;

  @IsInt()
  @Min(1)
  @Max(10)
  quantity!: number;

  @IsOptional()
  @IsIn(RETURN_REASON_CODES)
  reasonCode?: (typeof RETURN_REASON_CODES)[number];

  @IsOptional()
  @IsIn(RETURN_ITEM_CONDITIONS)
  conditionCode?: (typeof RETURN_ITEM_CONDITIONS)[number];

  @IsOptional()
  @IsString()
  @MaxLength(500)
  customerNote?: string;
}

export class CreateReturnRequestDto {
  @IsUUID()
  orderId!: string;

  @IsIn(RETURN_REASON_CODES)
  reasonCode!: (typeof RETURN_REASON_CODES)[number];

  @IsOptional()
  @IsIn(RETURN_RESOLUTION_PREFERENCES)
  resolutionPreference?: (typeof RETURN_RESOLUTION_PREFERENCES)[number];

  @IsOptional()
  @IsString()
  @MaxLength(1_000)
  customerNote?: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CreateReturnLineDto)
  items!: CreateReturnLineDto[];
}
