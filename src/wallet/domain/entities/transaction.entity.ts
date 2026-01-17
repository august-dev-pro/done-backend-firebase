export enum TransactionStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export class Transaction {
  constructor(
    public id: string,
    public taskId: string,
    public amount: number,
    public clientId: string,
    public runnerId: string,
    public status: TransactionStatus,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}