import { Injectable, Logger, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Notification } from '../../domain/entities/notification.entity';

import * as admin from 'firebase-admin';
import { NotificationDocument } from 'src/notifications/infrastructure/schemas/notification.schema';
import { Type } from 'typescript';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @InjectModel('Notification') private notificationModel: Model<NotificationDocument>,
  ) {}

  async sendNotification(userId: string, message: string, token?: string): Promise<Notification> {
    try {
      // Stocker la notification dans MongoDB
      const notification = new Notification('', userId, message, false);
      const createdNotification = await this.notificationModel.create({
        userId: notification.userId,
        message: notification.message,
        read: notification.read,
      });

      // Si un token FCM est fourni, envoyer une notification push
      if (token) {
        const payload = {
          notification: {
            title: 'New Notification',
            body: message,
          },
        };
        await admin.messaging().sendToDevice(token, payload);
        this.logger.log(`Push notification sent to user ${userId}`);
      }

      return this.toEntity(createdNotification);
    } catch (error) {
      this.logger.error(`Failed to send notification to user ${userId}: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to send notification');
    }
  }

  async getNotifications(userId: string): Promise<Notification[]> {
    try {
      const notifications = await this.notificationModel.find({ userId }).exec();
      return notifications.map(this.toEntity);
    } catch (error) {
      this.logger.error(`Failed to get notifications for user ${userId}: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to get notifications');
    }
  }

  async markAsRead(notificationId: string, userId: string): Promise<Notification> {
    try {
      const notification = await this.notificationModel
        .findOneAndUpdate(
          { _id: notificationId, userId },
          { read: true },
          { new: true },
        )
        .exec();
      if (!notification) {
        throw new NotFoundException(`Notification with ID ${notificationId} not found`);
      }
      return this.toEntity(notification);
    } catch (error) {
      this.logger.error(`Failed to mark notification as read: ${error.message}`, error.stack);
      throw new InternalServerErrorException('Failed to mark notification as read');
    }
  }

  private toEntity(doc: NotificationDocument): Notification {
    return new Notification(
      (doc._id as Types.ObjectId).toString(),
      doc.userId,
      doc.message,
      doc.read,
      doc.createdAt,
    );
  }
}