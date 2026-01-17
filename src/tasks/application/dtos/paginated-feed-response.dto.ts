import { ApiProperty } from '@nestjs/swagger';
import { TaskResponseDto } from './task-response.dto';

export class PaginatedFeedResponseDto {
  @ApiProperty({
    type: [TaskResponseDto],
    description: 'List of tasks in the feed',
  })
  tasks: TaskResponseDto[];

  @ApiProperty({ type: Number, description: 'Total number of tasks available' })
  total: number;
}
