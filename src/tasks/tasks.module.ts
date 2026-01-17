import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TasksController } from './presentation/tasks.controller';
import { TasksService } from './application/services/tasks.service';
import { TaskMongoRepository } from './infrastructure/repositories/task.repository';
import { TaskSchema } from './infrastructure/schemas/task.schema';
import { UsersModule } from '../users/users.module';
import { QueuesModule } from 'src/queues/queues.module';
import { CategoriesModule } from 'src/categories/categories.module';
import { ApplicationSchema } from './infrastructure/schemas/application.schema';

import { WalletModule } from 'src/wallet/wallet.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'Task', schema: TaskSchema },
      { name: 'Application', schema: ApplicationSchema },
    ]),
    UsersModule,
    QueuesModule,
    CategoriesModule,
    WalletModule,
  ],
  controllers: [TasksController],
  providers: [
    TasksService,
    { provide: 'TaskRepository', useClass: TaskMongoRepository },
  ],
  exports: [TasksService],
})
export class TasksModule {}
