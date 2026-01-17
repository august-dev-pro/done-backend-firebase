import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TicketCategory } from 'src/tickets/domain/entities/ticket.entity';

export class CreateTicketDto {
  @ApiProperty({
    description: 'Identifiant de la tâche liée au ticket',
    example: 'task_123abc',
  })
  @IsString()
  @IsNotEmpty()
  taskId: string;

  @ApiProperty({
    description: 'Catégorie du ticket',
    enum: TicketCategory,
    example: TicketCategory.QUALITY,
  })
  @IsEnum(TicketCategory)
  category: TicketCategory;

  @ApiProperty({
    description: 'Description du ticket',
    example: 'Le bouton de soumission ne fonctionne pas.',
  })
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  description: string;
}
