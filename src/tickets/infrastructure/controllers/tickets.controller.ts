import {
  Controller,
  Post,
  Get,
  Patch,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import { TicketsService } from '../../application/services/tickets.service';
import {
  Ticket,
  TicketCategory,
  TicketStatus,
} from '../../domain/entities/ticket.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';
import { CreateTicketDto } from 'src/tickets/application/dtos/create-ticket.dto';
import { UpdateTicketStatusDto } from 'src/tickets/application/dtos/update-status-ticket..dto';

@ApiTags('tickets')
@Controller('tickets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new ticket' })
  @ApiResponse({ status: 201, description: 'Ticket created', type: Ticket })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async createTicket(
    @Body() createTicketDto: CreateTicketDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Ticket> {
    return this.ticketsService.createTicket(
      createTicketDto.taskId,
      user,
      createTicketDto.category,
      createTicketDto.description,
    );
  }

  @Get('my-tickets')
  @ApiOperation({ summary: 'Get all tickets created by the current user' })
  @ApiResponse({
    status: 200,
    description: 'Tickets retrieved',
    type: [Ticket],
  })
  async getMyTickets(@CurrentUser() user: UserResponseDto): Promise<Ticket[]> {
    return this.ticketsService.getTicketsByCreator(user.id);
  }

  @Get('task/:taskId')
  @ApiOperation({ summary: 'Get all tickets for a specific task' })
  @ApiParam({ name: 'taskId', description: 'Task ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'Tickets retrieved',
    type: [Ticket],
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async getTicketsByTask(
    @Param('taskId') taskId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Ticket[]> {
    return this.ticketsService.getTicketsByTask(taskId, user);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Update the status of a ticket' })
  @ApiParam({ name: 'id', description: 'Ticket ID', type: String })
  @ApiResponse({ status: 200, description: 'Ticket updated', type: Ticket })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  async updateTicketStatus(
    @Param('id') ticketId: string,
    @Body() updateTicketStatusDto: UpdateTicketStatusDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Ticket> {
    return this.ticketsService.updateTicketStatus(
      ticketId,
      updateTicketStatusDto.status,
      user,
    );
  }
}
