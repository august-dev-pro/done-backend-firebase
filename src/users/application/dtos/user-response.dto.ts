import { Expose } from 'class-transformer';
import { Role } from '../../domain/enums/role.enum';
import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ description: 'User phone number', example: '+2251234567890' })
  phoneNumber: string;

  @ApiProperty({ description: 'User role', enum: Role, example: Role.CLIENT })
  role: Role;

  @ApiProperty({
    description: 'User email',
    example: 'john.doe@example.com',
    required: false,
  })
  email?: string;

  @ApiProperty({ description: 'First name', example: 'John', required: false })
  firstName?: string;

  @ApiProperty({ description: 'Last name', example: 'Doe', required: false })
  lastName?: string;

  @ApiProperty({
    description: 'Competencies for runners',
    example: ['plumbing', 'cleaning'],
    required: false,
  })
  competencies?: string[];

  @ApiProperty({
    description: 'Identity document for runners',
    example: 'ID123456',
    required: false,
  })
  identityDocument?: string;

  @ApiProperty({
    description: 'Verification status for runners',
    example: true,
    required: false,
  })
  isVerified?: boolean;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-04-15T12:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({ description: 'Update date', example: '2025-04-15T12:00:00Z' })
  updatedAt: Date;

  @ApiProperty({ example: 'fcm-token-example', required: false })
  @Expose()
  fcmToken?: string; 
}
