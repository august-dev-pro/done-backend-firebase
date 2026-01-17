import { Controller, Post, Body, Get, Param, Patch, Delete, HttpException, HttpStatus } from '@nestjs/common';
import { CategoriesService } from '../../application/services/categories.service';
import { ApiTags, ApiOperation, ApiResponse, ApiBody, ApiParam } from '@nestjs/swagger';
import { Category } from '../../domain/entities/category.entity';

@ApiTags('categories')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new category' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Plumbing' },
        description: { type: 'string', example: 'Tasks related to plumbing services' },
      },
      required: ['name'],
    },
  })
  @ApiResponse({ status: 201, description: 'Category created', type: Category })
  @ApiResponse({ status: 400, description: 'Category with this name already exists' })
  @ApiResponse({ status: 500, description: 'Failed to create category' })
  async create(
    @Body('name') name: string,
    @Body('description') description?: string,
  ): Promise<Category> {
    return this.categoriesService.create(name, description);
  }

  @Get()
  @ApiOperation({ summary: 'Get all categories' })
  @ApiResponse({ status: 200, description: 'List of categories', type: [Category] })
  @ApiResponse({ status: 500, description: 'Failed to retrieve categories' })
  async findAll(): Promise<Category[]> {
    return this.categoriesService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a category by ID' })
  @ApiParam({ name: 'id', description: 'Category ID', type: String })
  @ApiResponse({ status: 200, description: 'Category retrieved', type: Category })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({ status: 500, description: 'Failed to find category' })
  async findById(@Param('id') id: string): Promise<Category> {
    return this.categoriesService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a category' })
  @ApiParam({ name: 'id', description: 'Category ID', type: String })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        name: { type: 'string', example: 'Plumbing Updated' },
        description: { type: 'string', example: 'Updated description for plumbing services' },
      },
    },
  })
  @ApiResponse({ status: 200, description: 'Category updated', type: Category })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({ status: 400, description: 'Category with this name already exists' })
  @ApiResponse({ status: 500, description: 'Failed to update category' })
  async update(
    @Param('id') id: string,
    @Body('name') name?: string,
    @Body('description') description?: string,
  ): Promise<Category> {
    return this.categoriesService.update(id, name, description);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a category' })
  @ApiParam({ name: 'id', description: 'Category ID', type: String })
  @ApiResponse({ status: 204, description: 'Category deleted' })
  @ApiResponse({ status: 404, description: 'Category not found' })
  @ApiResponse({ status: 500, description: 'Failed to delete category' })
  async delete(@Param('id') id: string): Promise<void> {
    await this.categoriesService.delete(id);
  }
}