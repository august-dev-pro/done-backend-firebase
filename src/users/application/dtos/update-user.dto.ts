import { IsOptional, IsString, IsArray, IsBoolean } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({
    description: 'User email',
    example: 'john.doe@example.com',
    required: false,
  })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiProperty({ description: 'First name', example: 'John', required: false })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({ description: 'Last name', example: 'Doe', required: false })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    description: 'Competencies for runners',
    example: ['plumbing', 'cleaning'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  competencies?: string[];

  @ApiProperty({
    description: 'Identity document for runners',
    example: 'ID123456',
    required: false,
  })
  @IsOptional()
  @IsString()
  identityDocument?: string;

  @ApiProperty({
    description: 'Verification status for runners',
    example: true,
    required: false,
  })
  @IsOptional()
  @IsBoolean()
  isVerified?: boolean;

  @ApiProperty({
    description: 'FCM token for push notifications',
    example: 'fcm-token-example',
    required: false,
  })
  @IsOptional()
  @IsString()
  fcmToken?: string; // Ajout du token FCM
}