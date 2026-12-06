import { Inject, Injectable } from '@nestjs/common';
import {
  INotificationDeliveryStrategy,
  NotificationPayload,
} from '../interfaces/notification-strategy.interface';
import {
  INotificationsRepository,
  NOTIFICATIONS_REPOSITORY,
} from '../repositories/notifications.repository.interface';

@Injectable()
export class InAppNotificationStrategy
  implements INotificationDeliveryStrategy
{
  readonly channel = 'in-app';

  constructor(
    @Inject(NOTIFICATIONS_REPOSITORY)
    private readonly notificationsRepository: INotificationsRepository,
  ) {}

  async deliver(payload: NotificationPayload): Promise<void> {
    await this.notificationsRepository.create(payload);
  }
}
