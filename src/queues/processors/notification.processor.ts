import { Processor, Process, OnQueueFailed } from '@nestjs/bull';
import { Job } from 'bull';
import { Logger } from '@nestjs/common';
import {
  NotificationJobData,
  NOTIFICATION_QUEUE,
} from '../jobs/notification.job';
import * as firebase from 'firebase-admin';
import { UsersService } from '../../users/application/services/users.service';
import { EmailService } from '../../common/services/email.service';
import { NotificationsService } from '../../notifications/application/services/notifications.service';

@Processor(NOTIFICATION_QUEUE)
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly emailService: EmailService,
    private readonly notificationsService: NotificationsService,
  ) {}

  @Process()
  async handleNotification(job: Job<NotificationJobData>): Promise<void> {
    try {
      const { userId, message } = job.data;
      this.logger.log(
        `Processing notification for user ${userId}: ${message} (Priority: ${
          job.opts.priority || 'default'
        })`,
      );

      const user = await this.usersService.findById(userId);
      if (!user) {
        throw new Error(`User with ID ${userId} not found`);
      }

      // Envoyer la notification et stocker dans MongoDB via NotificationsService
      await this.notificationsService.sendNotification(
        userId,
        message,
        user.fcmToken, // Utiliser le token FCM stocké dans UserResponseDto
      );

      this.logger.log(`Notification sent to user ${userId}`);
    } catch (error) {
      this.logger.error(
        `Failed to process notification (Job ID: ${job.id}): ${error.message}`,
        error.stack,
      );
      throw error;
    }
  }

  @OnQueueFailed()
  async onQueueFailed(
    job: Job<NotificationJobData>,
    error: Error,
  ): Promise<void> {
    try {
      if (job.attemptsMade >= (job.opts.attempts || 3)) {
        this.logger.error(
          `Notification job ${job.id} failed after ${job.attemptsMade} attempts: ${error.message}`,
        );

        const admins = await this.usersService.findAdmins();
        if (!admins || admins.length === 0) {
          this.logger.warn(
            'No admins found to notify about notification failure',
          );
          return;
        }

        for (const admin of admins) {
          if (admin.email) {
            await this.emailService.sendEmail(
              admin.email,
              'Notification Failure Alert',
              `Failed to send notification to user ${job.data.userId} after ${job.attemptsMade} attempts: ${error.message}`,
            );
            this.logger.log(
              `Admin ${admin.id} notified via email about notification failure for job ${job.id}`,
            );
          } else {
            this.logger.warn(
              `Admin ${admin.id} does not have an email address`,
            );
          }
        }
      }
    } catch (adminError) {
      this.logger.error(
        `Failed to notify admins about notification failure: ${adminError.message}`,
        adminError.stack,
      );
    }
  }
}