import { IsInt, Max, Min } from 'class-validator';

/** PUT semantics: quantity is the target quantity, so retrying the request is idempotent. */
export class SetCartItemQuantityDto {
  @IsInt()
  @Min(1)
  @Max(10)
  quantity!: number;
}
