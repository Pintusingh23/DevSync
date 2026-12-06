import { Injectable } from '@nestjs/common';
import { DomainEventBus } from '../../events/domain-event-bus.service';
import {
  INotificationDeliveryStrategy,
  NotificationPayload,
} from '../interfaces/notification-strategy.interface';

@Injectable()
export class RealtimeNotificationStrategy
  implements INotificationDeliveryStrategy
{
  readonly channel = 'realtime-ws';

  constructor(private readonly eventBus: DomainEventBus) {}

  async deliver(payload: NotificationPayload): Promise<void> {
    await this.eventBus.publish({
      type: 'notification.created',
      actorId: payload.userId,
      entityType: 'Notification',
      entityId: payload.userId,
      summary: payload.message,
      recipientIds: [payload.userId],
      payload: {
        type: payload.type,
        title: payload.title,
        message: payload.message,
        metadata: payload.metadata,
      },
    });
  }
}
