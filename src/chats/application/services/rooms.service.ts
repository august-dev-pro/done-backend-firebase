import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  InternalServerErrorException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Chat } from '../../domain/entities/chat.entity';
import { Message } from '../../domain/entities/message.entity';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { NOTIFICATION_QUEUE } from '../../../queues/jobs/notification.job';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';
import { TasksService } from 'src/tasks/application/services/tasks.service';
import { TicketsService } from 'src/tickets/application/services/tickets.service';
import * as admin from 'firebase-admin';
import { ChatDocument } from 'src/chats/infrastructure/schemas/chat.schema';
import { TicketStatus } from 'src/tickets/domain/entities/ticket.entity';

@Injectable()
export class ChatsService {
  private readonly logger = new Logger(ChatsService.name);

  constructor(
    @InjectModel('Chat') private chatModel: Model<ChatDocument>,
    @InjectQueue(NOTIFICATION_QUEUE) private readonly notificationQueue: Queue,
    private readonly tasksService: TasksService,
    private readonly ticketsService: TicketsService,
  ) {}

  async createChatForTask(
    taskId: string,
    user: UserResponseDto,
  ): Promise<Chat> {
    try {
      const task = await this.tasksService.findById(taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${taskId} not found`);
      }

      if (task.clientId !== user.id && task.runnerId !== user.id) {
        throw new ForbiddenException(
          'Only the client or runner of the task can create a chat',
        );
      }

      const participants = [task.clientId, task.runnerId].filter(
        (id) => id !== undefined,
      ) as string[];
      if (participants.length !== 2) {
        throw new BadRequestException(
          'A chat must have exactly two participants: the client and the runner',
        );
      }

      const existingChat = await this.chatModel
        .findOne({ taskId, ticketId: { $exists: false } })
        .exec();
      if (existingChat) {
        return this.toEntity(existingChat);
      }

      const chat = new Chat('', taskId, undefined, participants);
      const createdChat = await this.chatModel.create({
        taskId: chat.taskId,
        participants: chat.participants,
      });

      const chatEntity = this.toEntity(createdChat);

      const recipientId =
        task.clientId === user.id ? task.runnerId : task.clientId;
      await this.notificationQueue.add(
        {
          userId: recipientId!,
          message: `A new chat has been created for task "${task.title}" by ${user.firstName} ${user.lastName}.`,
        },
        { priority: 1 },
      );

      return chatEntity;
    } catch (error) {
      this.logger.error(
        `Failed to create chat for task ${taskId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create chat');
    }
  }

  async createChatForTicket(
    ticketId: string,
    user: UserResponseDto,
  ): Promise<Chat> {
    try {
      const ticket = await this.ticketsService.findById(ticketId);
      if (!ticket) {
        throw new NotFoundException(`Ticket with ID ${ticketId} not found`);
      }

      const task = await this.tasksService.findById(ticket.taskId);
      if (!task) {
        throw new NotFoundException(`Task with ID ${ticket.taskId} not found`);
      }

      if (task.clientId !== user.id && task.runnerId !== user.id) {
        throw new ForbiddenException(
          'Only the client or runner of the task can create a chat for a ticket',
        );
      }

      const participants = [task.clientId, task.runnerId].filter(
        (id) => id !== undefined,
      ) as string[];
      if (participants.length !== 2) {
        throw new BadRequestException(
          'A chat must have exactly two participants: the client and the runner',
        );
      }

      const existingChat = await this.chatModel.findOne({ ticketId }).exec();
      if (existingChat) {
        return this.toEntity(existingChat);
      }

      const chat = new Chat('', ticket.taskId, ticketId, participants);
      const createdChat = await this.chatModel.create({
        taskId: chat.taskId,
        ticketId: chat.ticketId,
        participants: chat.participants,
      });

      const chatEntity = this.toEntity(createdChat);

      await this.ticketsService.updateTicketStatus(
        ticketId,
        TicketStatus.IN_PROGRESS,
        user,
      );

      const recipientId =
        task.clientId === user.id ? task.runnerId : task.clientId;
      await this.notificationQueue.add(
        {
          userId: recipientId!,
          message: `A new chat has been created for ticket "${ticketId}" by ${user.firstName} ${user.lastName}.`,
        },
        { priority: 1 },
      );

      return chatEntity;
    } catch (error) {
      this.logger.error(
        `Failed to create chat for ticket ${ticketId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to create chat');
    }
  }

  async sendMessage(
    chatId: string,
    sender: UserResponseDto,
    content: string,
  ): Promise<Message> {
    try {
      const chat = await this.chatModel.findById(chatId).exec();
      if (!chat) {
        throw new NotFoundException(`Chat with ID ${chatId} not found`);
      }

      if (!chat.participants.includes(sender.id)) {
        throw new ForbiddenException(
          'Only the client or runner can send messages in this chat',
        );
      }

      const filteredContent = this.filterPhoneNumbers(content);

      // Créer un nouveau message avec les champs mis à jour
      const messageRef = admin.firestore().collection('messages').doc();
      const message = new Message(
        messageRef.id,
        chatId, // Utilisation de chatId au lieu de roomId
        sender.id,
        filteredContent,
        new Date(),
        false, // isRead par défaut à false
        undefined, // Pas de pièce jointe pour l'instant
      );

      // Sauvegarder le message dans Firestore
      await messageRef.set({
        chatId: message.chatId,
        senderId: message.senderId,
        content: message.content,
        createdAt: message.createdAt,
        isRead: message.isRead,
        attachment: message.attachment || null, 
      });

      const recipientId = chat.participants.find((id) => id !== sender.id);
      if (recipientId) {
        await this.notificationQueue.add(
          {
            userId: recipientId,
            message: `You have a new message in chat ${chatId} from ${sender.firstName} ${sender.lastName}.`,
          },
          { priority: 1 },
        );
      }

      return message;
    } catch (error) {
      this.logger.error(
        `Failed to send message in chat ${chatId}: ${error.message}`,
        error.stack,
      );
      if (
        error instanceof NotFoundException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to send message');
    }
  }

  private filterPhoneNumbers(content: string): string {
    const phoneNumberRegex =
      /(\+\d{1,3}[-.\s]?\d{1,14})|(\d{3}[-.\s]?\d{3}[-.\s]?\d{4})/g;
    if (phoneNumberRegex.test(content)) {
      throw new BadRequestException(
        'Phone numbers are not allowed in chat messages',
      );
    }
    return content;
  }

  private toEntity(doc: ChatDocument): Chat {
    return new Chat(
      (doc._id as Types.ObjectId).toString(),
      doc.taskId,
      doc.ticketId,
      doc.participants,
      doc.createdAt,
      doc.updatedAt,
    );
  }
}
