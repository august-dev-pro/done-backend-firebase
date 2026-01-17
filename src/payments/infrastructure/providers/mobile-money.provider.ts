import { Injectable, Logger } from '@nestjs/common';
import { PaymentProvider } from '../../domain/interfaces/payment.provider.interface';

@Injectable()
export class MobileMoneyProvider implements PaymentProvider {
  private readonly logger = new Logger(MobileMoneyProvider.name);

  async processPayment(
    amount: number,
    phoneNumber: string,
  ): Promise<{ transactionId: string }> {
    try {
      // Simuler un appel à l'API Mobile Money (Orange, MTN, Moov)
      this.logger.log(`Processing payment of ${amount} FCFA to ${phoneNumber}`);
      return { transactionId: `txn_${Date.now()}` };
    } catch (error) {
      this.logger.error(
        `Failed to process payment: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to process payment: ${error.message}`);
    }
  }

  async verifyPayment(transactionId: string): Promise<boolean> {
    try {
      this.logger.log(`Verifying transaction ${transactionId}`);
      
      return true; // Simuler une vérification réussie
    } catch (error) {
      this.logger.error(
        `Failed to verify payment ${transactionId}: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to verify payment: ${error.message}`);
    }
  }
}
