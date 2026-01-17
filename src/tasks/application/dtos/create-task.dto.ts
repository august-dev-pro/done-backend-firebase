import { IsString, IsNumber, IsDateString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskDto {
  @ApiProperty({ description: 'Task title', example: 'Clean house' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Task description', example: 'Clean all rooms' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Task category', example: 'Cleaning' })
  @IsString()
  category: string;

  @ApiProperty({ description: 'Task category', example: 'Cleaning' })
  @IsString()
  categoryId: string;
  
  @ApiProperty({ description: 'Task location', example: 'Abidjan, Cocody' })
  @IsString()
  location: string;

  @ApiProperty({ description: 'Task budget', example: 10000 })
  @IsNumber()
  budget: number;

  @ApiProperty({ description: 'Due date', example: '2025-04-20T10:00:00Z' })
  @IsDateString()
  dueDate: Date;
}
