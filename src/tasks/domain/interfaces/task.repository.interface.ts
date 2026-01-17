import { Application } from '../entities/application.entity';
import { Task } from '../entities/task.entity';

export interface TaskRepository {
  create(task: Task): Promise<Task>;
  findById(id: string): Promise<Task | null>;
  findByClientId(clientId: string): Promise<Task[]>;
  findAvailable(): Promise<Task[]>;
  update(id: string, task: Partial<Task>): Promise<Task | null>;
  delete(id: string): Promise<void>;
  filter(
    filters: {
      status?: string;
      categoryId?: string;
      minBudget?: number;
      maxBudget?: number;
      clientId?: string | { $in: string[] };
    },
    page?: number,
    limit?: number,
  ): Promise<{ tasks: Task[]; total: number }>;
  addApplication(application: Application): Promise<Application>;
  getApplicationsByTaskId(taskId: string): Promise<Application[]>;
  updateApplicationStatus(
    applicationId: string,
    status: string,
  ): Promise<Application | null>;
  getApplicationsByClient(clientId: string): Promise<Application[]>;
  getApplicationsByRunner(
    runnerId: string,
    status?: string,
  ): Promise<Application[]>;
}
