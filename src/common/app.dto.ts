import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';

export class GenerateIdTokenDto {
  @ApiProperty({
    description: 'The phone number of the user (e.g., +2251234567890)',
    example: '+2251234567890',
  })
  @IsString()
  @IsNotEmpty()
  phoneNumber: string;
}
