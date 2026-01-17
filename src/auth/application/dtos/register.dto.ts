import { IsEnum, IsString, IsOptional, IsArray } from 'class-validator';
import { Role } from '../../../users/domain/enums/role.enum';
import { ApiProperty } from '@nestjs/swagger';

export class RegisterDto {
  @ApiProperty({ description: 'User phone number', example: '+2251234567890' })
  @IsString()
  phoneNumber: string;

  @ApiProperty({ description: 'User role', enum: Role, example: Role.CLIENT })
  @IsEnum(Role)
  role: Role;

  @ApiProperty({
    description: 'Firebase ID token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  idToken: string;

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
    description: 'FCM token for push notifications',
    example: 'fcm-token-example',
    required: false,
  })
  @IsOptional()
  @IsString()
  fcmToken?: string; 
}