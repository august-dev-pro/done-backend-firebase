export interface PaymentProvider {
  processPayment(
    amount: number,
    phoneNumber: string,
  ): Promise<{ transactionId: string }>;
  verifyPayment(transactionId: string): Promise<boolean>;
}
