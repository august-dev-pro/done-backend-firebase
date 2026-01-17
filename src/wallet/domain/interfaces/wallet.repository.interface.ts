import { Wallet } from '../entities/wallet.entity';
import { Transaction } from '../entities/transaction.entity';

export interface WalletRepository {
  findByUserId(userId: string): Promise<Wallet | null>;
  create(wallet: Wallet): Promise<Wallet>;
  findAll(): Promise<Wallet[]>;
  update(userId: string, balance: number): Promise<Wallet | null>;
  createTransaction(transaction: Transaction): Promise<Transaction>;
  updateTransaction(
    transactionId: string,
    status: string,
  ): Promise<Transaction | null>;
  findTransactionByTaskId(taskId: string): Promise<Transaction | null>;
}
