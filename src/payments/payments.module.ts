import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PaymentsController } from './presentation/payments.controller';
import { PaymentsService } from './application/services/payments.service';
import { PaymentSchema } from './infrastructure/schemas/payment.schema';
import { MobileMoneyProvider } from './infrastructure/providers/mobile-money.provider';
import { TasksModule } from '../tasks/tasks.module';
import { UsersModule } from '../users/users.module';
import { QueuesModule } from '../queues/queues.module';
import { WalletModule } from 'src/wallet/wallet.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Payment', schema: PaymentSchema }]),
    TasksModule,
    UsersModule,
    QueuesModule,
    WalletModule,
  ],
  controllers: [PaymentsController],
  providers: [
    PaymentsService,
    { provide: 'PaymentProvider', useClass: MobileMoneyProvider },
    { provide: 'PaymentProvider', useClass: MobileMoneyProvider },
  ],
})
export class PaymentsModule {}
