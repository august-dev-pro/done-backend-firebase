import { IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ description: 'User phone number', example: '+2251234567890' })
  @IsString()
  phoneNumber: string;

  @ApiProperty({
    description: 'Firebase ID token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  idToken: string;

  @ApiProperty({
    description: 'FCM token for push notifications',
    example: 'fcm-token-example',
    required: false,
  })
  @IsString()
  @IsOptional()
  fcmToken?: string; 
}