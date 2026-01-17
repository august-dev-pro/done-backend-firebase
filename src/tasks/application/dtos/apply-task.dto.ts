import { IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ApplyTaskDto {
  @ApiProperty({
    description: 'Message from the runner',
    example: 'I am interested in this task and have the required skills.',
  })
  @IsString()
  message: string;
}
