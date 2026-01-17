import { ApplicationStatus } from "../enums/application-status";


export class Application {
  constructor(
    public id: string,
    public taskId: string,
    public runnerId: string,
    public message: string,
    public status: ApplicationStatus,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}