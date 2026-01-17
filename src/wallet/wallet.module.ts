import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WalletService } from './application/services/wallet.service';
import { WalletMongoRepository } from './infrastructure/repositories/wallet.repository';
import { WalletSchema } from './infrastructure/schemas/wallet.schema';
import { TransactionSchema } from './infrastructure/schemas/transaction.schema';
import { WalletController } from './infrastructure/controllers/wallet.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Wallet', schema: WalletSchema },
      { name: 'Transaction', schema: TransactionSchema },
    ]),
  ],
  controllers: [WalletController],
  providers: [
    WalletService,
    { provide: 'WalletRepository', useClass: WalletMongoRepository },
  ],
  exports: [WalletService],
})
export class WalletModule {}