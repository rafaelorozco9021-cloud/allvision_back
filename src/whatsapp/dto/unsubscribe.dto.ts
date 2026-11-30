import { IsString } from 'class-validator';

export class UnsubscribeDto {
  @IsString()
  phoneNumber: string;
}
