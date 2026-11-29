import { Module } from '@nestjs/common';
import { NotificationFactory } from './factories/notification.factory';
import { NOTIFICATION_STRATEGIES } from './interfaces/notification-strategy.interface';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { NOTIFICATIONS_REPOSITORY } from './repositories/notifications.repository.interface';
import { PrismaNotificationsRepository } from './repositories/prisma-notifications.repository';
import { InAppNotificationStrategy } from './strategies/in-app-notification.strategy';
import { RealtimeNotificationStrategy } from './strategies/realtime-notification.strategy';

@Module({
  controllers: [NotificationsController],
  providers: [
    NotificationFactory,
    InAppNotificationStrategy,
    RealtimeNotificationStrategy,
    {
      provide: NOTIFICATIONS_REPOSITORY,
      useClass: PrismaNotificationsRepository,
    },
    {
      provide: NOTIFICATION_STRATEGIES,
      useFactory: (
        inApp: InAppNotificationStrategy,
        realtime: RealtimeNotificationStrategy,
      ) => [inApp, realtime],
      inject: [InAppNotificationStrategy, RealtimeNotificationStrategy],
    },
    NotificationsService,
  ],
  exports: [NotificationsService],
})
export class NotificationsModule {}
