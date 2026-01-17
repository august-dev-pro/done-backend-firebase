export class Follow {
  constructor(
    public id: string,
    public followerId: string, // ID du runner qui suit
    public followedId: string, // ID du client suivi
    public createdAt?: Date,
    public updatedAt?: Date,
  ) {}
}
