import { IsEnum, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { ApplicationStatus } from 'src/tasks/domain/enums/application-status';

export class FilterApplicationsDto {
  @ApiProperty({
    enum: ApplicationStatus,
    required: false,
    example: ApplicationStatus.PENDING,
  })
  @IsEnum(ApplicationStatus)
  @IsOptional()
  status?: ApplicationStatus;
}
