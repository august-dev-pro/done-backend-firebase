import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  UseGuards,
  Query,
} from '@nestjs/common';
import { TasksService } from '../application/services/tasks.service';
import { CreateTaskDto } from '../application/dtos/create-task.dto';
import { UpdateTaskDto } from '../application/dtos/update-task.dto';
import { ApplyTaskDto } from '../application/dtos/apply-task.dto';
import { TaskResponseDto } from '../application/dtos/task-response.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../auth/infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';
import { FilterTasksDto } from '../application/dtos/filter-tasks.dto';
import { TaskStatus } from '../domain/enums/task-status.enum';
import { Application } from '../domain/entities/application.entity';
import { FilterApplicationsDto } from '../application/dtos/filter-applications.dto';
import { ApplicationStatus } from '../domain/enums/application-status';
import { PaginationDto } from '../application/dtos/pagination.dto';
import { PaginatedFeedResponseDto } from '../application/dtos/paginated-feed-response.dto';

@ApiTags('tasks')
@Controller('tasks')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new task' })
  @ApiResponse({
    status: 201,
    description: 'Task created',
    type: TaskResponseDto,
  })
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<TaskResponseDto> {
    return this.tasksService.create(createTaskDto, user);
  }

  @Get('filter')
  @ApiOperation({ summary: 'Filter tasks by criteria' })
  @ApiQuery({
    name: 'status',
    enum: TaskStatus,
    required: false,
    example: TaskStatus.PENDING,
  })
  @ApiQuery({
    name: 'categoryId',
    type: String,
    required: false,
    example: 'category123',
  })
  @ApiQuery({
    name: 'minBudget',
    type: Number,
    required: false,
    example: 50,
    description: 'Minimum budget (number)',
  })
  @ApiQuery({
    name: 'maxBudget',
    type: Number,
    required: false,
    example: 100,
    description: 'Maximum budget (number)',
  })
  @ApiResponse({
    status: 200,
    description: 'List of filtered tasks',
    type: [TaskResponseDto],
  })
  @ApiResponse({ status: 500, description: 'Failed to filter tasks' })
  async filter(@Query() filterDto: FilterTasksDto): Promise<TaskResponseDto[]> {
    return this.tasksService.filter(filterDto);
  }

  @Get('available')
  @ApiOperation({ summary: 'Get available tasks for runners' })
  @ApiResponse({
    status: 200,
    description: 'Tasks found',
    type: [TaskResponseDto],
  })
  async findAvailable(): Promise<TaskResponseDto[]> {
    return this.tasksService.findAvailable();
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Delete task by ID' })
  @ApiResponse({ status: 204, description: 'Task deleted' })
  async delete(
    @Param('id') id: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<void> {
    return this.tasksService.delete(id, user);
  }

  @Post(':id/apply')
  @ApiOperation({ summary: 'Apply for a task (runners only)' })
  @ApiResponse({
    status: 200,
    description: 'Application submitted',
    type: TaskResponseDto,
  })
  async applyForTask(
    @Param('id') id: string,
    @Body() applyTaskDto: ApplyTaskDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<TaskResponseDto> {
    return this.tasksService.applyForTask(id, user, applyTaskDto);
  }

  @Get('applications')
  @ApiOperation({
    summary: "Get all applications for the client's tasks (client only)",
  })
  @ApiResponse({
    status: 200,
    description: 'Applications retrieved',
    type: [Application],
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getAllApplications(
    @CurrentUser() user: UserResponseDto,
  ): Promise<Application[]> {
    return this.tasksService.getAllApplicationsForClient(user);
  }

  @Get('my-applications')
  @ApiOperation({
    summary: 'Get all applications submitted by the runner (runner only)',
  })
  @ApiQuery({
    name: 'status',
    enum: ApplicationStatus,
    required: false,
    example: ApplicationStatus.PENDING,
  })
  @ApiResponse({
    status: 200,
    description: 'Applications retrieved',
    type: [Application],
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getMyApplications(
    @CurrentUser() user: UserResponseDto,
    @Query() filterDto: FilterApplicationsDto,
  ): Promise<Application[]> {
    return this.tasksService.getApplicationsForRunner(user, filterDto);
  }

  @Get(':id/applications')
  @ApiOperation({ summary: 'Get all applications for a task (client only)' })
  @ApiParam({ name: 'id', description: 'Task ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'Applications retrieved',
    type: [Application],
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async getApplications(
    @Param('id') taskId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Application[]> {
    return this.tasksService.getApplications(taskId, user);
  }

  @Post(':id/applications/:applicationId/accept')
  @ApiOperation({ summary: 'Accept an application for a task (client only)' })
  @ApiParam({ name: 'id', description: 'Task ID', type: String })
  @ApiParam({
    name: 'applicationId',
    description: 'Application ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Application accepted and task assigned',
    type: TaskResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Task or application not found' })
  async acceptApplication(
    @Param('id') taskId: string,
    @Param('applicationId') applicationId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<TaskResponseDto> {
    return this.tasksService.acceptApplication(taskId, applicationId, user);
  }

  @Post(':id/applications/:applicationId/reject')
  @ApiOperation({ summary: 'Reject an application for a task (client only)' })
  @ApiParam({ name: 'id', description: 'Task ID', type: String })
  @ApiParam({
    name: 'applicationId',
    description: 'Application ID',
    type: String,
  })
  @ApiResponse({
    status: 200,
    description: 'Application rejected',
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Task or application not found' })
  async rejectApplication(
    @Param('id') taskId: string,
    @Param('applicationId') applicationId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<void> {
    return this.tasksService.rejectApplication(taskId, applicationId, user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update task by ID' })
  @ApiResponse({
    status: 200,
    description: 'Task updated',
    type: TaskResponseDto,
  })
  async update(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<TaskResponseDto> {
    return this.tasksService.update(id, updateTaskDto, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all tasks for the current client' })
  @ApiResponse({
    status: 200,
    description: 'Tasks found',
    type: [TaskResponseDto],
  })
  async findByClient(
    @CurrentUser() user: UserResponseDto,
  ): Promise<TaskResponseDto[]> {
    return this.tasksService.findByClientId(user.id);
  }

  @Get('feed')
  @ApiOperation({
    summary: 'Get task feed for runners (tasks from followed clients)',
  })
  @ApiQuery({
    name: 'page',
    type: Number,
    required: false,
    example: 1,
    description: 'Page number (default: 1)',
  })
  @ApiQuery({
    name: 'limit',
    type: Number,
    required: false,
    example: 10,
    description: 'Number of tasks per page (default: 10)',
  })
  @ApiResponse({
    status: 200,
    description: 'Task feed retrieved with total count',
    type: PaginatedFeedResponseDto,
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getFeed(
    @CurrentUser() user: UserResponseDto,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginatedFeedResponseDto> {
    return this.tasksService.getFeed(user, paginationDto);
  }

  // NB : doit etre en derniere position
  @Get(':id')
  @ApiOperation({ summary: 'Get task by ID' })
  @ApiResponse({
    status: 200,
    description: 'Task found',
    type: TaskResponseDto,
  })
  async findById(@Param('id') id: string): Promise<TaskResponseDto> {
    return this.tasksService.findById(id);
  }
}
