import { ApiProperty } from '@nestjs/swagger';
import { TaskStatus } from '../../domain/enums/task-status.enum';

export class TaskResponseDto {
  @ApiProperty({ description: 'Task ID', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ description: 'Task title', example: 'Clean house' })
  title: string;

  @ApiProperty({ description: 'Task description', example: 'Clean all rooms' })
  description: string;

  @ApiProperty({ description: 'Task category', example: 'Cleaning' })
  category: string;


  @ApiProperty({ description: 'Task location', example: 'Abidjan, Cocody' })
  location: string;

  @ApiProperty({ description: 'Task budget', example: 10000 })
  budget: number;

  @ApiProperty({ description: 'Due date', example: '2025-04-20T10:00:00Z' })
  dueDate: Date;

  @ApiProperty({
    description: 'Client ID',
    example: '507f1f77bcf86cd799439011',
  })
  clientId: string;

  @ApiProperty({
    description: 'Task status',
    enum: TaskStatus,
    example: TaskStatus.PENDING,
  })
  status: TaskStatus;

  @ApiProperty({
    description: 'Assigned runner ID',
    example: '507f1f77bcf86cd799439011',
    required: false,
  })
  runnerId?: string;

  @ApiProperty({
    description: 'Creation date',
    example: '2025-04-15T12:00:00Z',
  })
  createdAt: Date;

  @ApiProperty({ description: 'Update date', example: '2025-04-15T12:00:00Z' })
  updatedAt: Date;
}
