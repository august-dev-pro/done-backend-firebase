export class Payment {
  constructor(
    public id: string,
    public taskId: string,
    public amount: number,
    public status: string,
    public provider: string,
    public clientId: string,
    public runnerId: string,
    public transactionId?: string,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}
