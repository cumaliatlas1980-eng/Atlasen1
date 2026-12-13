import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateSupportTicketDto {
  @IsString() @MinLength(1) @MaxLength(240)
  subject!: string;

  @IsString() @MinLength(1) @MaxLength(5_000)
  body!: string;
}

export class CreateSupportReplyDto {
  @IsString() @MinLength(1) @MaxLength(5_000)
  body!: string;
}
