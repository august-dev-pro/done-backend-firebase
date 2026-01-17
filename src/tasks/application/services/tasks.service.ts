import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
  BadRequestException,
  Logger,
  Inject,
} from '@nestjs/common';
import { Task } from '../../domain/entities/task.entity';
import { TaskRepository } from '../../domain/interfaces/task.repository.interface';
import { CreateTaskDto } from '../dtos/create-task.dto';
import { UpdateTaskDto } from '../dtos/update-task.dto';
import { ApplyTaskDto } from '../dtos/apply-task.dto';
import { TaskResponseDto } from '../dtos/task-response.dto';
import { TaskStatus } from '../../domain/enums/task-status.enum';
import { UserResponseDto } from '../../../users/application/dtos/user-response.dto';
import { plainToClass } from 'class-transformer';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NOTIFICATION_QUEUE } from '../../../queues/jobs/notification.job';
import { CategoriesService } from 'src/categories/application/services/categories.service';
import { FilterTasksDto } from '../dtos/filter-tasks.dto';
import { FilterApplicationsDto } from '../dtos/filter-applications.dto';
import { PaginatedFeedResponseDto } from '../dtos/paginated-feed-response.dto';
import { PaginationDto } from '../dtos/pagination.dto';
import { UsersService } from 'src/users/application/services/users.service';
import { WalletService } from 'src/wallet/application/services/wallet.service';
import { ApplicationStatus } from 'src/tasks/domain/enums/application-status';
import { Application } from 'src/tasks/domain/entities/application.entity';

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @Inject('TaskRepository') private readonly taskRepository: TaskRepository,
    @InjectQueue(NOTIFICATION_QUEUE) private readonly notificationQueue: Queue,
    private readonly categoriesService: CategoriesService,
    private readonly usersService: UsersService,
    private readonly walletService: WalletService,
  ) {}

  async create(
    createTaskDto: CreateTaskDto,
    client: UserResponseDto,
  ): Promise<TaskResponseDto> {
    try {
      if (client.role !== 'client') {
        throw new ForbiddenException('Only clients can create tasks');
      }

      const task = new Task(
        '',
        createTaskDto.title,
        createTaskDto.description,
        createTaskDto.category,
        createTaskDto.location,
        createTaskDto.budget,
        createTaskDto.dueDate,
        client.id,
        TaskStatus.PENDING,
        createTaskDto.categoryId,
      );

      const createdTask = await this.taskRepository.create(task);

      await this.notificationQueue.add(
        {
          userId: client.id,
          message: `Your task "${createTaskDto.title}" has been created.`,
        },
        { priority: 2 },
      );

      return plainToClass(TaskResponseDto, createdTask);
    } catch (error) {
      this.logger.error(`Failed to create task: ${error.message}`, error.stack);
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create task');
    }
  }

  async filter(filterDto: FilterTasksDto): Promise<TaskResponseDto[]> {
    try {
      const filters = {
        status: filterDto.status,
        categoryId: filterDto.categoryId,
        minBudget: filterDto.minBudget,
        maxBudget: filterDto.maxBudget,
      };

      const { tasks } = await this.taskRepository.filter(filters);
      return tasks.map((task) => plainToClass(TaskResponseDto, task));
    } catch (error) {
      this.logger.error(
        `Failed to filter tasks: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to filter tasks');
    }
  }

  async findById(id: string): Promise<TaskResponseDto> {
    try {
      const task = await this.taskRepository.findById(id);
      if (!task) {
        throw new NotFoundException(`Task with ID ${id} not found`);
      }
      // console.log('task finded: ', task);

      return plainToClass(TaskResponseDto, task);
    } catch (error) {
      this.logger.error(
        `Failed to find task by ID ${id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to find task');
    }
  }

  async findByClientId(clientId: string): Promise<TaskResponseDto[]> {
    try {
      const tasks = await this.taskRepository.findByClientId(clientId);
      return tasks.map((task) => plainToClass(TaskResponseDto, task));
    } catch (error) {
      this.logger.error(
        `Failed to find tasks by client ID ${clientId}: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find tasks by client');
    }
  }

  async findAvailable(): Promise<TaskResponseDto[]> {
    try {
      const tasks = await this.taskRepository.findAvailable();
      return tasks.map((task) => plainToClass(TaskResponseDto, task));
    } catch (error) {
      this.logger.error(
        `Failed to find available tasks: ${error.message}`,
        error.stack,
      );
      throw new InternalServerErrorException('Failed to find available tasks');
    }
  }

  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    user: UserResponseDto,
  ): Promise<TaskResponseDto> {
    try {
      const task = await this.taskRepository.findById(id);
      if (updateTaskDto.categoryId) {
        await this.categoriesService.findById(updateTaskDto.categoryId);
        task!.categoryId = updateTaskDto.categoryId;
      }
      if (!task) {
        throw new NotFoundException(`Task with ID ${id} not found`);
      }

      if (task.clientId !== user.id) {
        throw new ForbiddenException('Only the client can update this task');
      }

      const updatedTask = await this.taskRepository.update(id, updateTaskDto);
      if (!updatedTask) {
        throw new NotFoundException(
          `Task with ID ${id} not found after update`,
        );
      }

      // Si la tâche est marquée comme terminée, transférer l'argent bloqué au runner
      if (
        updateTaskDto.status === TaskStatus.COMPLETED &&
        task.status !== TaskStatus.COMPLETED
      ) {
        await this.walletService.transferFunds(id);
        await this.sendCompletionNotifications(updatedTask);
      }

      return plainToClass(TaskResponseDto, updatedTask);
    } catch (error) {
      this.logger.error(
        `Failed to update task with ID ${id}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update task');
    }
  }

  async delete(id: string, user: UserResponseDto): Promise<void> {
    try {
      const task = await this.taskRepository.findById(id);
      if (!task) {
        throw new NotFoundException(`Task with ID ${id} not found`);
      }

      if (task.clientId !== user.id) {
        throw new ForbiddenException('Only the client can delete this task');
      }

      // Si une transaction est associée à la tâche, annuler et rembourser
      await this.walletService.cancelTransaction(id);

      await this.taskRepository.delete(id);

      await this.sendCancellationNotifications(task);
    } catch (error) {
      this.logger.error(
        `Failed to delete task with ID ${id}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to delete task');
    }
  }

  async applyForTask(
    taskId: string,
    runner: UserResponseDto,
    applyTaskDto: ApplyTaskDto,
  ): Promise<TaskResponseDto> {
    try {
      if (runner.role !== 'runner') {
        throw new ForbiddenException('Only runners can apply for tasks');
      }

      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }
      console.log(task.status !== TaskStatus.PENDING);
      if (task.status !== TaskStatus.PENDING || task.runnerId) {
        throw new BadRequestException('Task is not available for application');
      }

      // Vérifier si le runner a déjà postulé
      const existingApplication =
        await this.taskRepository.getApplicationsByTaskId(taskId);
      if (
        existingApplication.some(
          (app) =>
            app.runnerId === runner.id &&
            app.status === ApplicationStatus.PENDING,
        )
      ) {
        throw new BadRequestException('You have already applied for this task');
      }

      // Créer une candidature
      const application = new Application(
        '',
        taskId,
        runner.id,
        applyTaskDto.message,
        ApplicationStatus.PENDING,
      );

      const createdApplication = await this.taskRepository.addApplication(
        application,
      );

      // await this.sendApplicationNotifications(task, runner, applyTaskDto.message);

      return plainToClass(TaskResponseDto, task);
    } catch (error) {
      this.logger.error(
        `Failed to apply for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to apply for task');
    }
  }

  async getApplications(
    taskId: string,
    client: UserResponseDto,
  ): Promise<Application[]> {
    try {
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.clientId !== client.id) {
        throw new ForbiddenException(
          'Only the client can view applications for this task',
        );
      }

      const applications = await this.taskRepository.getApplicationsByTaskId(
        taskId,
      );
      return applications;
    } catch (error) {
      this.logger.error(
        `Failed to get applications for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to get applications');
    }
  }

  async acceptApplication(
    taskId: string,
    applicationId: string,
    client: UserResponseDto,
  ): Promise<TaskResponseDto> {
    try {
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.clientId !== client.id) {
        throw new ForbiddenException(
          'Only the client can accept applications for this task',
        );
      }

      if (task.status !== TaskStatus.PENDING || task.runnerId) {
        throw new BadRequestException('Task is not available for assignment');
      }

      const application = await this.taskRepository.updateApplicationStatus(
        applicationId,
        ApplicationStatus.ACCEPTED,
      );
      if (!application) {
        throw new NotFoundException(
          `Application with ID ${applicationId} not found`,
        );
      }

      if (application.taskId !== taskId) {
        throw new BadRequestException(
          'Application does not belong to this task',
        );
      }

      // Bloquer les fonds dans le portefeuille du client
      await this.walletService.blockFunds(
        taskId,
        client.id,
        application.runnerId,
        task.budget,
      );

      // Assigner le runner à la tâche et mettre à jour le statut
      const updatedTask = await this.taskRepository.update(taskId, {
        runnerId: application.runnerId,
        status: TaskStatus.ASSIGNED,
      });

      if (!updatedTask) {
        throw new NotFoundException(
          `Task with ID ${taskId} not found after update`,
        );
      }

      // Rejeter automatiquement les autres candidatures
      const otherApplications =
        await this.taskRepository.getApplicationsByTaskId(taskId);
      for (const app of otherApplications) {
        if (
          app.id !== applicationId &&
          app.status === ApplicationStatus.PENDING
        ) {
          await this.taskRepository.updateApplicationStatus(
            app.id,
            ApplicationStatus.REJECTED,
          );
          await this.sendRejectionNotifications(app);
        }
      }

      await this.sendAcceptanceNotifications(updatedTask, application);

      return plainToClass(TaskResponseDto, updatedTask);
    } catch (error) {
      this.logger.error(
        `Failed to accept application ${applicationId} for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to accept application');
    }
  }

  async rejectApplication(
    taskId: string,
    applicationId: string,
    client: UserResponseDto,
  ): Promise<void> {
    try {
      const task = await this.taskRepository.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.clientId !== client.id) {
        throw new ForbiddenException(
          'Only the client can reject applications for this task',
        );
      }

      const application = await this.taskRepository.updateApplicationStatus(
        applicationId,
        ApplicationStatus.REJECTED,
      );
      if (!application) {
        throw new NotFoundException(
          `Application with ID ${applicationId} not found`,
        );
      }

      if (application.taskId !== taskId) {
        throw new BadRequestException(
          'Application does not belong to this task',
        );
      }

      await this.sendRejectionNotifications(application);
    } catch (error) {
      this.logger.error(
        `Failed to reject application ${applicationId} for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to reject application');
    }
  }

  private async sendApplicationNotifications(
    task: Task,
    runner: UserResponseDto,
    message: string,
  ): Promise<void> {
    try {
      await this.notificationQueue.add(
        {
          userId: task.clientId,
          message: `Runner ${runner.firstName} ${runner.lastName} has applied for your task "${task.title}". Message: ${message}`,
        },
        { priority: 1 },
      );

      await this.notificationQueue.add(
        {
          userId: runner.id,
          message: `You have successfully applied for task "${task.title}".`,
        },
        { priority: 2 },
      );

      this.logger.log(`Notifications queued for task application ${task.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to queue notifications for task application ${task.id}: ${error.message}`,
        error.stack,
      );
    }
  }

  private async sendAcceptanceNotifications(
    task: Task,
    application: Application,
  ): Promise<void> {
    try {
      await this.notificationQueue.add(
        {
          userId: task.clientId,
          message: `You have accepted a runner for your task "${task.title}".`,
        },
        { priority: 1 },
      );

      await this.notificationQueue.add(
        {
          userId: application.runnerId,
          message: `Your application for task "${task.title}" has been accepted.`,
        },
        { priority: 1 },
      );

      this.logger.log(`Notifications queued for task acceptance ${task.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to queue notifications for task acceptance ${task.id}: ${error.message}`,
        error.stack,
      );
    }
  }

  private async sendRejectionNotifications(
    application: Application,
  ): Promise<void> {
    try {
      await this.notificationQueue.add(
        {
          userId: application.runnerId,
          message: `Your application for task ID ${application.taskId} has been rejected.`,
        },
        { priority: 2 },
      );

      this.logger.log(
        `Notifications queued for application rejection ${application.id}`,
      );
    } catch (error) {
      this.logger.error(
        `Failed to queue notifications for application rejection ${application.id}: ${error.message}`,
        error.stack,
      );
    }
  }

  private async sendCompletionNotifications(task: Task): Promise<void> {
    try {
      await this.notificationQueue.add(
        {
          userId: task.clientId,
          message: `Your task "${task.title}" has been marked as completed.`,
        },
        { priority: 1 },
      );

      if (task.runnerId) {
        await this.notificationQueue.add(
          {
            userId: task.runnerId,
            message: `The task "${task.title}" you were assigned to has been marked as completed.`,
          },
          { priority: 2 },
        );
      }

      this.logger.log(`Notifications queued for task completion ${task.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to queue notifications for task completion ${task.id}: ${error.message}`,
        error.stack,
      );
    }
  }

  private async sendCancellationNotifications(task: Task): Promise<void> {
    try {
      await this.notificationQueue.add(
        {
          userId: task.clientId,
          message: `Your task "${task.title}" has been cancelled.`,
        },
        { priority: 1 },
      );

      if (task.runnerId) {
        await this.notificationQueue.add(
          {
            userId: task.runnerId,
            message: `The task "${task.title}" you were assigned to has been cancelled.`,
          },
          { priority: 2 },
        );
      }

      this.logger.log(`Notifications queued for task cancellation ${task.id}`);
    } catch (error) {
      this.logger.error(
        `Failed to queue notifications for task cancellation ${task.id}: ${error.message}`,
        error.stack,
      );
    }
  }

  async getAllApplicationsForClient(
    client: UserResponseDto,
  ): Promise<Application[]> {
    try {
      if (client.role !== 'client') {
        throw new ForbiddenException(
          'Only clients can view their applications',
        );
      }

      const applications = await this.taskRepository.getApplicationsByClient(
        client.id,
      );
      return applications;
    } catch (error) {
      this.logger.error(
        `Failed to get applications for client ${client.id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to get applications for client',
      );
    }
  }

  async getApplicationsForRunner(
    runner: UserResponseDto,
    filterDto: FilterApplicationsDto,
  ): Promise<Application[]> {
    try {
      if (runner.role !== 'runner') {
        throw new ForbiddenException(
          'Only runners can view their applications',
        );
      }

      const applications = await this.taskRepository.getApplicationsByRunner(
        runner.id,
        filterDto.status,
      );
      return applications;
    } catch (error) {
      this.logger.error(
        `Failed to get applications for runner ${runner.id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Failed to get applications for runner',
      );
    }
  }

  async getFeed(
    runner: UserResponseDto,
    paginationDto: PaginationDto,
  ): Promise<PaginatedFeedResponseDto> {
    try {
      if (runner.role !== 'runner') {
        throw new ForbiddenException('Only runners can view their feed');
      }

      const followedClientIds = await this.usersService.getFollowedClients(
        runner.id,
      );
      if (followedClientIds.length === 0) {
        return { tasks: [], total: 0 };
      }

      const { tasks, total } = await this.taskRepository.filter(
        {
          clientId: { $in: followedClientIds },
          status: TaskStatus.PENDING,
        },
        paginationDto.page,
        paginationDto.limit,
      );

      return {
        tasks: tasks.map((task) => plainToClass(TaskResponseDto, task)),
        total,
      };
    } catch (error) {
      this.logger.error(
        `Failed to get feed for runner ${runner.id}: ${error.message}`,
        error.stack,
      );
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to get feed');
    }
  }
}
