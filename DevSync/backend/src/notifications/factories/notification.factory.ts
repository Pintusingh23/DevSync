import { Injectable } from '@nestjs/common';
import { DomainEvent } from '../../events/domain-event-bus.service';
import { NotificationPayload } from '../interfaces/notification-strategy.interface';

/**
 * Factory Pattern: Encapsulates creation of notification payloads
 * from heterogeneous domain events.
 */
@Injectable()
export class NotificationFactory {
  createFromDomainEvent(
    event: DomainEvent,
    recipientId: string,
  ): NotificationPayload {
    switch (event.type) {
      case 'task.created':
        return {
          userId: recipientId,
          type: 'TASK_ASSIGNED',
          title: 'New Task Assigned',
          message: event.summary,
          metadata: {
            entityId: event.entityId,
            projectId: event.projectId,
          },
        };
      case 'task.updated':
        return {
          userId: recipientId,
          type: 'TASK_UPDATED',
          title: 'Task Updated',
          message: event.summary,
          metadata: {
            entityId: event.entityId,
            projectId: event.projectId,
          },
        };
      case 'team.member_added':
        return {
          userId: recipientId,
          type: 'TEAM_INVITE',
          title: 'Added to Team',
          message: event.summary,
          metadata: { teamId: event.teamId },
        };
      case 'document.updated':
        return {
          userId: recipientId,
          type: 'DOC_UPDATED',
          title: 'Document Updated',
          message: event.summary,
          metadata: {
            entityId: event.entityId,
            projectId: event.projectId,
          },
        };
      case 'message.sent':
        return {
          userId: recipientId,
          type: 'MESSAGE_RECEIVED',
          title: 'New Message',
          message: event.summary,
          metadata: event.payload,
        };
      default:
        return {
          userId: recipientId,
          type: 'SYSTEM_EVENT',
          title: 'Workspace Update',
          message: event.summary,
          metadata: {
            entityId: event.entityId,
            projectId: event.projectId,
          },
        };
    }
  }
}
