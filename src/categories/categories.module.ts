import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CategoriesController } from './infrastructure/controllers/categories.controller';
import { CategoriesService } from './application/services/categories.service';
import { CategoryMongoRepository } from './infrastructure/repositories/category.repository';
import { CategorySchema } from './infrastructure/schemas/category.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: 'Category', schema: CategorySchema }]),
  ],
  controllers: [CategoriesController],
  providers: [
    CategoriesService,
    { provide: 'CategoryRepository', useClass: CategoryMongoRepository },
  ],
  exports: [CategoriesService],
})
export class CategoriesModule {}