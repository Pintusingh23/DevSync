import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { DomainEvent, DomainEventBus } from '../events/domain-event-bus.service';
import { NotificationFactory } from './factories/notification.factory';
import {
  INotificationDeliveryStrategy,
  NOTIFICATION_STRATEGIES,
  NotificationPayload,
} from './interfaces/notification-strategy.interface';
import {
  INotificationsRepository,
  NOTIFICATIONS_REPOSITORY,
} from './repositories/notifications.repository.interface';

@Injectable()
export class NotificationsService implements OnModuleInit {
  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY)
    private readonly notificationsRepository: INotificationsRepository,
    @Inject(NOTIFICATION_STRATEGIES)
    private readonly strategies: INotificationDeliveryStrategy[],
    private readonly notificationFactory: NotificationFactory,
    private readonly eventBus: DomainEventBus,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('task.created', (e) => this.handleDomainEvent(e));
    this.eventBus.subscribe('task.updated', (e) => this.handleDomainEvent(e));
    this.eventBus.subscribe('team.member_added', (e) =>
      this.handleDomainEvent(e),
    );
    this.eventBus.subscribe('document.updated', (e) =>
      this.handleDomainEvent(e),
    );
  }

  async handleDomainEvent(event: DomainEvent): Promise<void> {
    const recipients = (event.recipientIds ?? []).filter(
      (id) => id && id !== event.actorId,
    );
    if (recipients.length === 0) return;

    for (const recipientId of recipients) {
      const payload = this.notificationFactory.createFromDomainEvent(
        event,
        recipientId,
      );
      await this.dispatch(payload);
    }
  }

  async dispatch(payload: NotificationPayload): Promise<void> {
    await Promise.allSettled(
      this.strategies.map((strategy) => strategy.deliver(payload)),
    );
  }

  findForUser(userId: string, unreadOnly = false) {
    return this.notificationsRepository.findByUser(userId, unreadOnly);
  }

  markAsRead(id: string, userId: string) {
    return this.notificationsRepository.markAsRead(id, userId);
  }

  markAllAsRead(userId: string) {
    return this.notificationsRepository.markAllAsRead(userId);
  }
}
