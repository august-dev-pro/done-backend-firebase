import { TaskStatus } from '../enums/task-status.enum';

export class Task {
  constructor(
    public id: string,
    public title: string,
    public description: string,
    public category: string,
    public location: string,
    public budget: number,
    public dueDate: Date,
    public clientId: string,
    public status: TaskStatus,
    public categoryId: string,
    public runnerId?: string,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}
