import {
  IsString,
  IsNumber,
  IsDateString,
  IsOptional,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../../domain/enums/task-status.enum';

export class UpdateTaskDto {
  @ApiProperty({
    description: 'Task title',
    example: 'Clean house',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    description: 'Task description',
    example: 'Clean all rooms',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Task category',
    example: 'Cleaning',
    required: false,
  })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiProperty({
    description: 'Task location',
    example: 'Abidjan, Cocody',
    required: false,
  })
  @IsOptional()
  @IsString()
  location?: string;

  @ApiProperty({ description: 'Task budget', example: 10000, required: false })
  @IsOptional()
  @IsNumber()
  budget?: number;

  @ApiProperty({
    description: 'Due date',
    example: '2025-04-20T10:00:00Z',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  dueDate?: Date;

  @ApiProperty({
    description: 'Task status',
    enum: TaskStatus,
    example: TaskStatus.ASSIGNED,
    required: false,
  })
  @IsOptional()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiProperty({
    description: 'Assigned runner ID',
    example: '507f1f77bcf86cd799439011',
  })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({
    description: 'Assigned runner ID',
    example: '507f1f77bcf86cd799439011',
    required: false,
  })
  @IsOptional()
  @IsString()
  runnerId?: string;
}
