import { Notification } from '@prisma/client';

export const NOTIFICATIONS_REPOSITORY = Symbol('NOTIFICATIONS_REPOSITORY');

export interface CreateNotificationInput {
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

export interface INotificationsRepository {
  create(data: CreateNotificationInput): Promise<Notification>;
  findByUser(userId: string, unreadOnly?: boolean): Promise<Notification[]>;
  markAsRead(id: string, userId: string): Promise<Notification>;
  markAllAsRead(userId: string): Promise<number>;
}
