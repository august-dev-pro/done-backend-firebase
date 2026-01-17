export class Category {
  constructor(
    public id: string,
    public name: string,
    public description?: string,
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}