import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TicketsService } from './application/services/tickets.service';
import { TicketMongoRepository } from './infrastructure/repositories/ticket.repository';
import { TicketSchema } from './infrastructure/schemas/ticket.schema';
import { TicketsController } from './infrastructure/controllers/tickets.controller';
import { BullModule } from '@nestjs/bull';
import { NOTIFICATION_QUEUE } from '../queues/jobs/notification.job';
import { TasksModule } from 'src/tasks/tasks.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Ticket', schema: TicketSchema },
    ]),
    BullModule.registerQueue({
      name: NOTIFICATION_QUEUE,
    }),
    TasksModule,
  ],
  controllers: [TicketsController],
  providers: [
    TicketsService,
    { provide: 'TicketRepository', useClass: TicketMongoRepository },
  ],
  exports: [TicketsService],
})
export class TicketsModule {}