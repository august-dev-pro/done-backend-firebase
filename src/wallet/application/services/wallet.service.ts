import {
  Injectable,
  NotFoundException,
  BadRequestException,
  InternalServerErrorException,
  Logger,
  Inject,
} from '@nestjs/common';
import { WalletRepository } from '../../domain/interfaces/wallet.repository.interface';
import { Wallet } from '../../domain/entities/wallet.entity';
import {
  Transaction,
  TransactionStatus,
} from '../../domain/entities/transaction.entity';

@Injectable()
export class WalletService {
  private readonly logger = new Logger(WalletService.name);

  constructor(
    @Inject('WalletRepository')
    private readonly walletRepository: WalletRepository,
  ) {}

  async createWalletForUser(userId: string): Promise<Wallet> {
    const existing = await this.walletRepository.findByUserId(userId);
    if (existing) return existing;
    return this.walletRepository.create(new Wallet('', userId, 0));
  }

  async getWallet(userId: string): Promise<Wallet> {
    try {
      /* const wallets = await this.findAllWallets();
      console.log('wallets are: ', wallets); */

      const wallet = await this.walletRepository.findByUserId(userId);

      if (!wallet) {
        throw new NotFoundException(`Wallet for user ${userId} not found`);
      }

      return wallet;
    } catch (error) {
      this.logger.error(
        `Failed to get wallet for user ${userId}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to get wallet');
    }
  }

  async blockFunds(
    taskId: string,
    clientId: string,
    runnerId: string,
    amount: number,
  ): Promise<Transaction> {
    try {
      const clientWallet = await this.getWallet(clientId);
      if (clientWallet.balance < amount) {
        throw new BadRequestException('Insufficient funds in client wallet');
      }

      // Déduire l'argent du portefeuille du client
      await this.walletRepository.update(
        clientId,
        clientWallet.balance - amount,
      );

      // Créer une transaction en statut PENDING
      const transaction = new Transaction(
        '',
        taskId,
        amount,
        clientId,
        runnerId,
        TransactionStatus.PENDING,
      );
      return await this.walletRepository.createTransaction(transaction);
    } catch (error) {
      this.logger.error(
        `Failed to block funds for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to block funds');
    }
  }

  async transferFunds(taskId: string): Promise<void> {
    try {
      const transaction = await this.walletRepository.findTransactionByTaskId(
        taskId,
      );
      console.log('transaction is: ', transaction);

      if (!transaction) {
        throw new NotFoundException(`Transaction for task ${taskId} not found`);
      }

      if (transaction.status !== TransactionStatus.PENDING) {
        throw new BadRequestException('Transaction is not in pending state');
      }

      // Transférer l'argent au runner
      const runnerWallet = await this.getWallet(transaction.runnerId);

      await this.walletRepository.update(
        transaction.runnerId,
        runnerWallet.balance + transaction.amount,
      );

      // Mettre à jour le statut de la transaction
      await this.walletRepository.updateTransaction(
        transaction.id,
        TransactionStatus.COMPLETED,
      );
    } catch (error) {
      this.logger.error(
        `Failed to transfer funds for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to transfer funds');
    }
  }

  async cancelTransaction(taskId: string): Promise<void> {
    try {
      const transaction = await this.walletRepository.findTransactionByTaskId(
        taskId,
      );
      if (!transaction) {
        throw new NotFoundException(`Transaction for task ${taskId} not found`);
      }

      if (transaction.status !== TransactionStatus.PENDING) {
        throw new BadRequestException('Transaction is not in pending state');
      }

      // Rembourser le client
      const clientWallet = await this.getWallet(transaction.clientId);
      await this.walletRepository.update(
        transaction.clientId,
        clientWallet.balance + transaction.amount,
      );

      // Mettre à jour le statut de la transaction
      await this.walletRepository.updateTransaction(
        transaction.id,
        TransactionStatus.CANCELLED,
      );
    } catch (error) {
      this.logger.error(
        `Failed to cancel transaction for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to cancel transaction');
    }
  }

  async findAllWallets(): Promise<Wallet[]> {
    const wallets = this.walletRepository.findAll();
    return wallets;
  }
}
