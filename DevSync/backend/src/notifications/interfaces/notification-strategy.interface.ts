export const NOTIFICATION_STRATEGIES = Symbol('NOTIFICATION_STRATEGIES');

export interface NotificationPayload {
  userId: string;
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, unknown>;
}

/**
 * Strategy Pattern + OCP + ISP:
 * Any new delivery channel (Email, Slack, Push) implements this interface
 * without modifying NotificationsService.
 */
export interface INotificationDeliveryStrategy {
  readonly channel: string;
  deliver(payload: NotificationPayload): Promise<void>;
}
