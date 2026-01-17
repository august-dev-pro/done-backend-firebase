import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Ticket } from '../../domain/entities/ticket.entity';
import { TicketRepository } from '../../domain/interfaces/ticket.repository.interface';
import { TicketDocument } from '../schemas/ticket.schema';

@Injectable()
export class TicketMongoRepository implements TicketRepository {
  private readonly logger = new Logger(TicketMongoRepository.name);

  constructor(
    @InjectModel('Ticket') private ticketModel: Model<TicketDocument>,
  ) {}

  async create(ticket: Ticket): Promise<Ticket> {
    try {
      const ticketData = {
        taskId: ticket.taskId,
        creatorId: ticket.creatorId,
        category: ticket.category,
        description: ticket.description,
        status: ticket.status,
        chatId: ticket.chatId,
      };
      const createdTicket = await this.ticketModel.create(ticketData);
      return this.toEntity(createdTicket);
    } catch (error) {
      this.logger.error(`Failed to create ticket: ${error.message}`, error.stack);
      throw new Error(`Failed to create ticket: ${error.message}`);
    }
  }

  async findById(id: string): Promise<Ticket | null> {
    try {
      const ticket = await this.ticketModel.findById(id).exec();
      return ticket ? this.toEntity(ticket) : null;
    } catch (error) {
      this.logger.error(`Failed to find ticket by ID ${id}: ${error.message}`, error.stack);
      throw new Error(`Failed to find ticket by ID ${id}: ${error.message}`);
    }
  }

  async findByCreatorId(creatorId: string): Promise<Ticket[]> {
    try {
      const tickets = await this.ticketModel.find({ creatorId }).exec();
      return tickets.map(this.toEntity);
    } catch (error) {
      this.logger.error(`Failed to find tickets by creator ${creatorId}: ${error.message}`, error.stack);
      throw new Error(`Failed to find tickets by creator ${creatorId}: ${error.message}`);
    }
  }

  async findByTaskId(taskId: string): Promise<Ticket[]> {
    try {
      const tickets = await this.ticketModel.find({ taskId }).exec();
      return tickets.map(this.toEntity);
    } catch (error) {
      this.logger.error(`Failed to find tickets by task ${taskId}: ${error.message}`, error.stack);
      throw new Error(`Failed to find tickets by task ${taskId}: ${error.message}`);
    }
  }

  async update(id: string, ticket: Partial<Ticket>): Promise<Ticket | null> {
    try {
      const updatedTicket = await this.ticketModel
        .findByIdAndUpdate(id, ticket, { new: true })
        .exec();
      return updatedTicket ? this.toEntity(updatedTicket) : null;
    } catch (error) {
      this.logger.error(`Failed to update ticket with ID ${id}: ${error.message}`, error.stack);
      throw new Error(`Failed to update ticket with ID ${id}: ${error.message}`);
    }
  }

  private toEntity(doc: TicketDocument): Ticket {
    return new Ticket(
      (doc._id  as Types.ObjectId).toString(),
      doc.taskId,
      doc.creatorId,
      doc.category,
      doc.description,
      doc.status,
      doc.chatId,
      doc.createdAt,
      doc.updatedAt,
    );
  }
}