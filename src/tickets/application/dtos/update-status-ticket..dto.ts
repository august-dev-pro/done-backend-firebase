import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TicketStatus } from 'src/tickets/domain/entities/ticket.entity';

export class UpdateTicketStatusDto {
  @ApiProperty({
    description: 'Nouveau statut du ticket',
    enum: TicketStatus,
    example: TicketStatus.RESOLVED,
  })
  @IsEnum(TicketStatus)
  status: TicketStatus;
}
