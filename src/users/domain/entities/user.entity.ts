import { Role } from '../enums/role.enum';

// user.entity.ts
export class User {
  constructor(
    public phoneNumber: string,
    public role: Role,
    public id?: string,
    public email?: string,
    public firstName?: string,
    public lastName?: string,
    public competencies?: string[],
    public identityDocument?: string,
    public isVerified?: boolean,
    public createdAt?: Date,
    public updatedAt?: Date,
    public fcmToken?: string,
  ) {}

  toPersistence(): Omit<
    this,
    'id' | 'createdAt' | 'updatedAt' | 'toPersistence'
  > {
    const { id, createdAt, updatedAt, ...rest } = this;
    return rest;
  }
}
