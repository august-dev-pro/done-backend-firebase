export class Wallet {
  constructor(
    public id: string,
    public userId: string,
    public balance: number,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}