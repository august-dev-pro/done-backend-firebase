import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ChatsService } from './application/services/chats.service';
import { ChatSchema } from './infrastructure/schemas/chat.schema';
import { ChatsController } from './infrastructure/controllers/chats.controller';
import { BullModule } from '@nestjs/bull';
import { NOTIFICATION_QUEUE } from '../queues/jobs/notification.job';
import { TasksModule } from '../tasks/tasks.module';
import { TicketsModule } from '../tickets/tickets.module';
import { RoomSchema } from './infrastructure/schemas/room.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Room', schema: RoomSchema },{ name: 'Chat', schema: ChatSchema }]),
    BullModule.registerQueue({
      name: NOTIFICATION_QUEUE,
    }),
    TasksModule,
    TicketsModule,
  ],
  controllers: [ChatsController],
  providers: [ChatsService],
  exports: [ChatsService],
})
export class ChatsModule {}
