export class Chat {
  constructor(
    public id: string,
    public taskId: string,
    public ticketId?: string,
    public participants?: string[], // Liste des IDs des participants (client, runner, admin)
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}