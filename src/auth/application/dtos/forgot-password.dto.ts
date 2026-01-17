import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ForgotPasswordDto {
  @ApiProperty({ description: 'User phone number', example: '+2251234567890' })
  @IsString()
  phoneNumber: string;
}
