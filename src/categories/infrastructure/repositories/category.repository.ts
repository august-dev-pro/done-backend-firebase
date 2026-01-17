import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Category } from '../../domain/entities/category.entity';
import { CategoryRepository } from '../../domain/interfaces/category.repository.interface';
import { CategoryDocument } from '../schemas/category.schema';

@Injectable()
export class CategoryMongoRepository implements CategoryRepository {
  private readonly logger = new Logger(CategoryMongoRepository.name);

  constructor(
    @InjectModel('Category') private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(category: Category): Promise<Category> {
    try {
      const categoryData = {
        name: category.name,
        description: category.description,
      };

      const createdCategory = await this.categoryModel.create(categoryData);
      return this.toEntity(createdCategory);
    } catch (error) {
      this.logger.error(`Failed to create category: ${error.message}`, error.stack);
      throw new Error(`Failed to create category: ${error.message}`);
    }
  }

  async findAll(): Promise<Category[]> {
    try {
      const categories = await this.categoryModel.find().exec();
      return categories.map(this.toEntity);
    } catch (error) {
      this.logger.error(`Failed to find all categories: ${error.message}`, error.stack);
      throw new Error(`Failed to find all categories: ${error.message}`);
    }
  }

  async findById(id: string): Promise<Category | null> {
    try {
      const category = await this.categoryModel.findById(id).exec();
      return category ? this.toEntity(category) : null;
    } catch (error) {
      this.logger.error(`Failed to find category by ID ${id}: ${error.message}`, error.stack);
      throw new Error(`Failed to find category by ID ${id}: ${error.message}`);
    }
  }

  async findByName(name: string): Promise<Category | null> {
    try {
      const category = await this.categoryModel.findOne({ name }).exec();
      return category ? this.toEntity(category) : null;
    } catch (error) {
      this.logger.error(`Failed to find category by name ${name}: ${error.message}`, error.stack);
      throw new Error(`Failed to find category by name ${name}: ${error.message}`);
    }
  }

  async update(id: string, category: Partial<Category>): Promise<Category | null> {
    try {
      const updatedCategory = await this.categoryModel
        .findByIdAndUpdate(id, category, { new: true })
        .exec();
      return updatedCategory ? this.toEntity(updatedCategory) : null;
    } catch (error) {
      this.logger.error(`Failed to update category with ID ${id}: ${error.message}`, error.stack);
      throw new Error(`Failed to update category with ID ${id}: ${error.message}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.categoryModel.findByIdAndDelete(id).exec();
    } catch (error) {
      this.logger.error(`Failed to delete category with ID ${id}: ${error.message}`, error.stack);
      throw new Error(`Failed to delete category with ID ${id}: ${error.message}`);
    }
  }

  private toEntity(doc: CategoryDocument): Category {
    return new Category(
       (doc._id as Types.ObjectId).toString(),
      doc.name,
      doc.description,
      doc.createdAt,
      doc.updatedAt,
    );
  }
}