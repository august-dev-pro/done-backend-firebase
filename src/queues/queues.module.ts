import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { NotificationProcessor } from './processors/notification.processor';
import { UsersModule } from '../users/users.module';
import { EmailModule } from '../common/email.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { NOTIFICATION_QUEUE } from './jobs/notification.job';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('redis.host', 'localhost'),
          port: configService.get<number>('redis.port', 6379),
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue({
      name: NOTIFICATION_QUEUE,
      defaultJobOptions: {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      },
    }),
    UsersModule,
    EmailModule,
    NotificationsModule, // Ajout de NotificationsModule
  ],
  providers: [NotificationProcessor],
  exports: [BullModule],
})
export class QueuesModule {}