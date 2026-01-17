export class Room {
  constructor(
    public id: string,
    public taskId: string,
    public ticketId?: string,
    public clientId?: string, // ID du client
    public runnerId?: string, // ID du runner
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}
