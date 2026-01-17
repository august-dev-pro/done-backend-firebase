import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
  Logger,
  Inject,
} from '@nestjs/common';
import { TicketRepository } from '../../domain/interfaces/ticket.repository.interface';
import {
  Ticket,
  TicketStatus,
  TicketCategory,
} from '../../domain/entities/ticket.entity';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NOTIFICATION_QUEUE } from '../../../queues/jobs/notification.job';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';
import { TasksService } from 'src/tasks/application/services/tasks.service';

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(
    @Inject('TicketRepository')
    private readonly ticketRepository: TicketRepository,
    @InjectQueue(NOTIFICATION_QUEUE) private readonly notificationQueue: Queue,
    private readonly tasksService: TasksService,
  ) {}

  async findById(id: string): Promise<Ticket> {
    try {
      const ticket = await this.ticketRepository.findById(id);
      if (!ticket) {
        throw new NotFoundException(`Ticket with ID ${id} not found`);
      }
      return ticket;
    } catch (error) {
      this.logger.error(
        `Failed to find ticket by ID ${id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to find ticket');
    }
  }

  async createTicket(
    taskId: string,
    creator: UserResponseDto,
    category: TicketCategory,
    description: string,
  ): Promise<Ticket> {
    try {
      const task = await this.tasksService.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.clientId !== creator.id && task.runnerId !== creator.id) {
        throw new ForbiddenException(
          'Only the client or runner of the task can create a ticket',
        );
      }

      const ticket = new Ticket(
        '',
        taskId,
        creator.id,
        category,
        description,
        TicketStatus.OPEN,
      );
      const createdTicket = await this.ticketRepository.create(ticket);

      // Notifier l'autre participant
      const recipientId =
        task.clientId === creator.id ? task.runnerId : task.clientId;
      if (recipientId) {
        await this.notificationQueue.add(
          {
            userId: recipientId,
            message: `A new ticket has been created for task "${task.title}" by ${creator.firstName} ${creator.lastName}. Category: ${category}`,
          },
          { priority: 1 },
        );
      }

      return createdTicket;
    } catch (error) {
      this.logger.error(
        `Failed to create ticket for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create ticket');
    }
  }

  async getTicketsByCreator(creatorId: string): Promise<Ticket[]> {
    try {
      return await this.ticketRepository.findByCreatorId(creatorId);
    } catch (error) {
      this.logger.error(
        `Failed to get tickets for creator ${creatorId}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to get tickets');
    }
  }

  async getTicketsByTask(
    taskId: string,
    user: UserResponseDto,
  ): Promise<Ticket[]> {
    try {
      const task = await this.tasksService.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.clientId !== user.id && task.runnerId !== user.id) {
        throw new ForbiddenException(
          'Only the client or runner of the task can view tickets',
        );
      }

      return await this.ticketRepository.findByTaskId(taskId);
    } catch (error) {
      this.logger.error(
        `Failed to get tickets for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to get tickets');
    }
  }

  async updateTicketStatus(
    ticketId: string,
    status: TicketStatus,
    user: UserResponseDto,
  ): Promise<Ticket> {
    try {
      const ticket = await this.ticketRepository.findById(ticketId);
      if (!ticket) {
        throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
      }

      const task = await this.tasksService.findById(ticket.taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${ticket.taskId} not found`);
      }

      if (ticket.creatorId !== user.id) {
        throw new ForbiddenException(
          'Only the ticket creator can update the ticket status',
        );
      }

      const updatedTicket = await this.ticketRepository.update(ticketId, {
        status,
      });
      if (!updatedTicket) {
        throw new NotFoundException(
          `Ticket with ID ${ticketId} not found after update`,
        );
      }

      // Notifier l'autre participant
      const recipientId =
        task.clientId === user.id ? task.runnerId : task.clientId;
      if (recipientId) {
        await this.notificationQueue.add(
          {
            userId: recipientId,
            message: `The status of your ticket for task "${task.title}" has been updated to ${status}.`,
          },
          { priority: 1 },
        );
      }

      return updatedTicket;
    } catch (error) {
      this.logger.error(
        `Failed to update ticket ${ticketId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update ticket');
    }
  }
}
