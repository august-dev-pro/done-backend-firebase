import { Injectable, NotFoundException, BadRequestException, InternalServerErrorException, Logger, Inject } from '@nestjs/common';
import { Category } from '../../domain/entities/category.entity';
import { CategoryRepository } from '../../domain/interfaces/category.repository.interface';
import { plainToClass } from 'class-transformer';

@Injectable()
export class CategoriesService {
  private readonly logger = new Logger(CategoriesService.name);

  constructor(
    @Inject('CategoryRepository') private readonly categoryRepository: CategoryRepository,
  ) {}

  async create(name: string, description?: string): Promise<Category> {
    try {
      const existingCategory = await this.categoryRepository.findByName(name);
      if (existingCategory) {
        throw new BadRequestException(`Category with name ${name} already exists`);
      }

      const category = new Category('', name, description);
      const createdCategory = await this.categoryRepository.create(category);
      return createdCategory;
    } catch (error) {
      this.logger.error(`Failed to create category: ${error.message}`, error.stack);
      if (error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create category');
    }
  }

  async findAll(): Promise<Category[]> {
    try {
      return await this.categoryRepository.findAll();
    } catch (error) {
      this.logger.error(`Failed to retrieve categories: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to retrieve categories');
    }
  }

  async findById(id: string): Promise<Category> {
    try {
      const category = await this.categoryRepository.findById(id);
      if (!category) {
        throw new NotFoundException(`Category with ID ${id} not found`);
      }
      return category;
    } catch (error) {
      this.logger.error(`Failed to find category by ID ${id}: ${error.message}`, error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to find category');
    }
  }

  async findByName(name: string): Promise<Category | null> {
    try {
      return await this.categoryRepository.findByName(name);
    } catch (error) {
      this.logger.error(`Failed to find category by name ${name}: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to find category by name');
    }
  }

  async update(id: string, name?: string, description?: string): Promise<Category> {
    try {
      const category = await this.findById(id);
      if (name) {
        const existingCategory = await this.findByName(name);
        if (existingCategory && existingCategory.id !== id) {
          throw new BadRequestException(`Category with name ${name} already exists`);
        }
        category.name = name;
      }
      if (description !== undefined) {
        category.description = description;
      }

      const updatedCategory = await this.categoryRepository.update(id, category);
      if (!updatedCategory) {
        throw new NotFoundException(`Category with ID ${id} not found`);
      }
      return updatedCategory;
    } catch (error) {
      this.logger.error(`Failed to update category with ID ${id}: ${error.message}`, error.stack);
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update category');
    }
  }

  async delete(id: string): Promise<void> {
    try {
      const category = await this.findById(id);
      await this.categoryRepository.delete(id);
    } catch (error) {
      this.logger.error(`Failed to delete category with ID ${id}: ${error.message}`, error.stack);
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete category');
    }
  }
}