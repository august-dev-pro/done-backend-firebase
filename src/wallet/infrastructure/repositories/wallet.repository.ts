import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Wallet } from '../../domain/entities/wallet.entity';
import {
  Transaction,
  TransactionStatus,
} from '../../domain/entities/transaction.entity';
import { WalletRepository } from '../../domain/interfaces/wallet.repository.interface';
import { WalletDocument } from '../schemas/wallet.schema';
import { TransactionDocument } from '../schemas/transaction.schema';

@Injectable()
export class WalletMongoRepository implements WalletRepository {
  private readonly logger = new Logger(WalletMongoRepository.name);

  constructor(
    @InjectModel('Wallet') private walletModel: Model<WalletDocument>,
    @InjectModel('Transaction')
    private transactionModel: Model<TransactionDocument>,
  ) {}

  async findByUserId(userId: string): Promise<Wallet | null> {
    try {
      const wallet = await this.walletModel.findOne({ userId }).exec();
      return wallet ? this.toWalletEntity(wallet) : null;
    } catch (error) {
      this.logger.error(
        `Failed to find wallet for user ${userId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find wallet for user ${userId}: ${error.message}`,
      );
    }
  }
  async findAll(): Promise<Wallet[]> {
    try {
      const wallets = await this.walletModel.find().exec();
      return wallets.map((wallet) => this.toWalletEntity(wallet));
    } catch (error) {
      this.logger.error(
        `Failed to find wallets : ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to find wallet : ${error.message}`);
    }
  }

  async create(wallet: Wallet): Promise<Wallet> {
    try {
      const walletData = {
        userId: wallet.userId,
        balance: wallet.balance,
      };
      const createdWallet = await this.walletModel.create(walletData);
      return this.toWalletEntity(createdWallet);
    } catch (error) {
      this.logger.error(
        `Failed to create wallet: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to create wallet: ${error.message}`);
    }
  }

  async update(userId: string, balance: number): Promise<Wallet | null> {
    try {
      const updatedWallet = await this.walletModel
        .findOneAndUpdate({ userId }, { balance }, { new: true })
        .exec();
      return updatedWallet ? this.toWalletEntity(updatedWallet) : null;
    } catch (error) {
      this.logger.error(
        `Failed to update wallet for user ${userId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to update wallet for user ${userId}: ${error.message}`,
      );
    }
  }

  async createTransaction(transaction: Transaction): Promise<Transaction> {
    try {
      const existingTransaction = await this.findTransactionByTaskId(
        transaction.taskId,
      );

      if (existingTransaction !== null) {
        this.logger.warn(
          `Une transaction pour cette tâche existe déjà (runnerId: ${existingTransaction.runnerId})`,
        );
        return existingTransaction;
      }

      const transactionData = {
        taskId: transaction.taskId,
        amount: transaction.amount,
        clientId: transaction.clientId,
        runnerId: transaction.runnerId,
        status: transaction.status,
      };
      const createdTransaction = await this.transactionModel.create(
        transactionData,
      );
      return this.toTransactionEntity(createdTransaction);
    } catch (error) {
      this.logger.error(
        `Failed to create transaction: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to create transaction: ${error.message}`);
    }
  }

  async updateTransaction(
    transactionId: string,
    status: string,
  ): Promise<Transaction | null> {
    try {
      const updatedTransaction = await this.transactionModel
        .findByIdAndUpdate(transactionId, { status }, { new: true })
        .exec();
      return updatedTransaction
        ? this.toTransactionEntity(updatedTransaction)
        : null;
    } catch (error) {
      this.logger.error(
        `Failed to update transaction ${transactionId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to update transaction ${transactionId}: ${error.message}`,
      );
    }
  }

  async findTransactionByTaskId(taskId: string): Promise<Transaction | null> {
    try {
      const transaction = await this.transactionModel
        .findOne({ taskId })
        .exec();
      return transaction ? this.toTransactionEntity(transaction) : null;
    } catch (error) {
      this.logger.error(
        `Failed to find transaction for task ${taskId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find transaction for task ${taskId}: ${error.message}`,
      );
    }
  }

  private toWalletEntity(doc: WalletDocument): Wallet {
    return new Wallet(
      (doc._id as Types.ObjectId).toString(),
      doc.userId,
      doc.balance,
      doc.createdAt,
      doc.updatedAt,
    );
  }

  private toTransactionEntity(doc: TransactionDocument): Transaction {
    return new Transaction(
      (doc._id as Types.ObjectId).toString(),
      doc.taskId,
      doc.amount,
      doc.clientId,
      doc.runnerId,
      doc.status,
      doc.createdAt,
      doc.updatedAt,
    );
  }
}
