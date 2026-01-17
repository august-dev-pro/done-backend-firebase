export enum TicketCategory {
  PAYMENT = 'payment',
  QUALITY = 'quality',
  CANCELLATION = 'cancellation',
  OTHER = 'other',
}

export enum TicketStatus {
  OPEN = 'open',
  IN_PROGRESS = 'in_progress',
  RESOLVED = 'resolved',
  CLOSED = 'closed',
}

export class Ticket {
  constructor(
    public id: string,
    public taskId: string,
    public creatorId: string,
    public category: TicketCategory,
    public description: string,
    public status: TicketStatus,
    public chatId?: string, // Optionnel, défini si un chat est créé
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}