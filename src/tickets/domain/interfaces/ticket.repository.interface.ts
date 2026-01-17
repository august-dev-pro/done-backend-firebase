import { Ticket } from '../entities/ticket.entity';

export interface TicketRepository {
  create(ticket: Ticket): Promise<Ticket>;
  findById(id: string): Promise<Ticket | null>;
  findByCreatorId(creatorId: string): Promise<Ticket[]>;
  findByTaskId(taskId: string): Promise<Ticket[]>;
  update(id: string, ticket: Partial<Ticket>): Promise<Ticket | null>;
}