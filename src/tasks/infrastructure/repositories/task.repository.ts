import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task } from '../../domain/entities/task.entity';
import { TaskRepository } from '../../domain/interfaces/task.repository.interface';
import { TaskDocument } from '../schemas/task.schema';
import { TaskStatus } from '../../domain/enums/task-status.enum';
import { ApplicationDocument } from '../schemas/application.schema';
import { Application } from 'src/tasks/domain/entities/application.entity';

@Injectable()
export class TaskMongoRepository implements TaskRepository {
  private readonly logger = new Logger(TaskMongoRepository.name);

  constructor(
    @InjectModel('Task') private taskModel: Model<TaskDocument>,
    @InjectModel('Application')
    private applicationModel: Model<ApplicationDocument>,
  ) {}

  async create(task: Task): Promise<Task> {
    try {
      const createdTask = await this.taskModel.create(task);
      return this.toEntity(createdTask);
    } catch (error) {
      this.logger.error(`Failed to create task: ${error.message}`, error.stack);
      throw new Error(`Failed to create task: ${error.message}`);
    }
  }

  async findById(id: string): Promise<Task | null> {
    try {
      const task = await this.taskModel.findById(id).exec();
      return task ? this.toEntity(task) : null;
    } catch (error) {
      this.logger.error(
        `Failed to find task by ID ${id}: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to find task by ID ${id}: ${error.message}`);
    }
  }

  async findByClientId(clientId: string): Promise<Task[]> {
    try {
      const tasks = await this.taskModel.find({ clientId }).exec();
      return tasks.map(this.toEntity);
    } catch (error) {
      this.logger.error(
        `Failed to find tasks by client ID ${clientId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find tasks by client ID ${clientId}: ${error.message}`,
      );
    }
  }

  async findAvailable(): Promise<Task[]> {
    try {
      const tasks = await this.taskModel
        .find({ status: TaskStatus.PENDING, runnerId: null })
        .exec();
      return tasks.map(this.toEntity);
    } catch (error) {
      this.logger.error(
        `Failed to find available tasks: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to find available tasks: ${error.message}`);
    }
  }

  async update(id: string, task: Partial<Task>): Promise<Task | null> {
    try {
      const updatedTask = await this.taskModel
        .findByIdAndUpdate(id, task, { new: true })
        .exec();
      return updatedTask ? this.toEntity(updatedTask) : null;
    } catch (error) {
      this.logger.error(
        `Failed to update task with ID ${id}: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to update task with ID ${id}: ${error.message}`);
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.taskModel.findByIdAndDelete(id).exec();
    } catch (error) {
      this.logger.error(
        `Failed to delete task with ID ${id}: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to delete task with ID ${id}: ${error.message}`);
    }
  }
  async filter(
    filters: {
      status?: string;
      categoryId?: string;
      minBudget?: number;
      maxBudget?: number;
      clientId?: string | { $in: string[] };
    },
    page: number = 1,
    limit: number = 10,
  ): Promise<{ tasks: Task[]; total: number }> {
    try {
      const query: any = {};

      if (filters.status) {
        query.status = filters.status;
      }

      if (filters.categoryId) {
        query.categoryId = filters.categoryId;
      }

      if (filters.minBudget || filters.maxBudget) {
        query.budget = {};
        if (filters.minBudget) {
          query.budget.$gte = filters.minBudget;
        }
        if (filters.maxBudget) {
          query.budget.$lte = filters.maxBudget;
        }
      }

      if (filters.clientId) {
        query.clientId = filters.clientId;
      }

      const skip = (page - 1) * limit;

      this.logger.debug(
        `Filtering tasks with query: ${JSON.stringify(
          query,
        )}, page: ${page}, limit: ${limit}, skip: ${skip}`,
      );

      // Compter le nombre total de tâches correspondant au filtre
      const total = await this.taskModel.countDocuments(query).exec();
      this.logger.debug(`Total tasks matching query: ${total}`);

      // Récupérer les tâches paginées
      const tasks = await this.taskModel
        .find(query)
        .sort({ createdAt: -1 }) // Tri par date de création (du plus récent au plus ancien)
        .skip(skip)
        .limit(limit)
        .exec();
      this.logger.debug(`Filtered tasks: ${JSON.stringify(tasks)}`);

      const entities = tasks.map(this.toEntity);
      this.logger.debug(`Transformed entities: ${JSON.stringify(entities)}`);

      return { tasks: entities, total };
    } catch (error) {
      this.logger.error(
        `Failed to filter tasks: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to filter tasks: ${error.message}`);
    }
  }
  async addApplication(application: Application): Promise<Application> {
    try {
      const applicationData = {
        taskId: application.taskId,
        runnerId: application.runnerId,
        message: application.message,
        status: application.status,
      };

      this.logger.debug(
        `Adding application with data: ${JSON.stringify(applicationData)}`,
      );
      const createdApplication = await this.applicationModel.create(
        applicationData,
      );
      this.logger.debug(
        `Created application document: ${JSON.stringify(createdApplication)}`,
      );
      return this.toApplicationEntity(createdApplication);
    } catch (error) {
      this.logger.error(
        `Failed to add application: ${error.message}`,
        error.stack,
      );
      throw new Error(`Failed to add application: ${error.message}`);
    }
  }

  async getApplicationsByTaskId(taskId: string): Promise<Application[]> {
    try {
      const applications = await this.applicationModel.find({ taskId }).exec();
      this.logger.debug(
        `Found applications for task ${taskId}: ${JSON.stringify(
          applications,
        )}`,
      );
      return applications.map(this.toApplicationEntity);
    } catch (error) {
      this.logger.error(
        `Failed to find applications for task ${taskId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find applications for task ${taskId}: ${error.message}`,
      );
    }
  }

  async updateApplicationStatus(
    applicationId: string,
    status: string,
  ): Promise<Application | null> {
    try {
      const updatedApplication = await this.applicationModel
        .findByIdAndUpdate(applicationId, { status }, { new: true })
        .exec();
      this.logger.debug(
        `Updated application with ID ${applicationId}: ${JSON.stringify(
          updatedApplication,
        )}`,
      );
      return updatedApplication
        ? this.toApplicationEntity(updatedApplication)
        : null;
    } catch (error) {
      this.logger.error(
        `Failed to update application with ID ${applicationId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to update application with ID ${applicationId}: ${error.message}`,
      );
    }
  }

  async getApplicationsByClient(clientId: string): Promise<Application[]> {
    try {
      // Récupérer toutes les tâches du client
      const tasks = await this.taskModel.find({ clientId }).exec();
      const taskIds = tasks.map((task) => task._id);

      // Récupérer toutes les candidatures pour ces tâches
      const applications = await this.applicationModel
        .find({ taskId: { $in: taskIds } })
        .exec();
      this.logger.debug(
        `Found applications for client ${clientId}: ${JSON.stringify(
          applications,
        )}`,
      );
      return applications.map(this.toApplicationEntity);
    } catch (error) {
      this.logger.error(
        `Failed to find applications for client ${clientId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find applications for client ${clientId}: ${error.message}`,
      );
    }
  }

  async getApplicationsByRunner(
    runnerId: string,
    status?: string,
  ): Promise<Application[]> {
    try {
      const query: any = { runnerId };

      if (status) {
        query.status = status;
      }

      const applications = await this.applicationModel.find(query).exec();
      this.logger.debug(
        `Found applications for runner ${runnerId}: ${JSON.stringify(
          applications,
        )}`,
      );
      return applications.map(this.toApplicationEntity);
    } catch (error) {
      this.logger.error(
        `Failed to find applications for runner ${runnerId}: ${error.message}`,
        error.stack,
      );
      throw new Error(
        `Failed to find applications for runner ${runnerId}: ${error.message}`,
      );
    }
  }

  private toEntity(doc: TaskDocument): Task {
    return new Task(
      (doc._id as Types.ObjectId).toString(),
      doc.title,
      doc.description,
      doc.category,
      doc.location,
      doc.budget,
      doc.dueDate,
      doc.clientId,
      doc.status,
      doc.categoryId,
      doc.runnerId,
      doc.createdAt,
      doc.updatedAt,
    );
  }
  private toApplicationEntity(doc: ApplicationDocument): Application {
    console.log(doc);
    const entity = new Application(
      (doc._id as Types.ObjectId).toString(),
      doc.taskId,
      doc.runnerId,
      doc.message,
      doc.status,
    );
    entity.createdAt = doc.createdAt;
    entity.updatedAt = doc.updatedAt;
    return entity;
  }
}
