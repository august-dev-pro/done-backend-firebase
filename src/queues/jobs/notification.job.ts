// src/queues/jobs/notification.job.ts

export interface NotificationJobData {
  userId: string;
  message: string;
  priority?: number; // Priorité du job (1 = haute priorité, 10 = basse priorité)
}

export const NOTIFICATION_QUEUE = 'notifications';
