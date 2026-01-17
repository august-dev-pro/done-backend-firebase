import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './presentation/users.controller';
import { UsersService } from './application/services/users.service';
import { UserMongoRepository } from './infrastructure/repositories/user.repository';
import { UserSchema } from './infrastructure/schemas/user.schema';
import { FollowSchema } from './infrastructure/schemas/follow.schema';
import { BullModule } from '@nestjs/bull';
import { NOTIFICATION_QUEUE } from 'src/queues/jobs/notification.job';
import { WalletModule } from 'src/wallet/wallet.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'User', schema: UserSchema },
      { name: 'Follow', schema: FollowSchema },
    ]),
    BullModule.registerQueue({
      name: NOTIFICATION_QUEUE,
    }),
    WalletModule,
  ],
  controllers: [UsersController],
  providers: [
    UsersService,
    { provide: 'UserRepository', useClass: UserMongoRepository },
  ],
  exports: [UsersService, 'UserRepository'],
})
export class UsersModule {}
