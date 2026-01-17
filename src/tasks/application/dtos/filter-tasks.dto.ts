import { IsEnum, IsNumber, IsString, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { TaskStatus } from '../../domain/enums/task-status.enum';
import { ApiProperty } from '@nestjs/swagger';

export class FilterTasksDto {
  @ApiProperty({ enum: TaskStatus, required: false, example: TaskStatus.PENDING})
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @ApiProperty({ example: 'category123', required: false })
  @IsString()
  @IsOptional()
  categoryId?: string;

  @ApiProperty({ example: 50, required: false })
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? undefined : parsed;
    }
    return value;
  })
  minBudget?: number;

  @ApiProperty({ example: 100, required: false })
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      const parsed = parseFloat(value);
      return isNaN(parsed) ? undefined : parsed;
    }
    return value;
  })
  maxBudget?: number;
}