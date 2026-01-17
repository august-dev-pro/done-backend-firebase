export class Message {
  constructor(
    public id: string, 
    public chatId: string, 
    public senderId: string, 
    public content: string,
    public createdAt: Date, 
    public isRead: boolean = false,
    public attachment?: string, 
  ) {}
}
