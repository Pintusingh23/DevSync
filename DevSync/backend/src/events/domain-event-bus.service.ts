import { Injectable, Logger } from '@nestjs/common';

export type DomainEventType =
  | 'project.created'
  | 'project.updated'
  | 'project.deleted'
  | 'task.created'
  | 'task.updated'
  | 'task.deleted'
  | 'team.created'
  | 'team.member_added'
  | 'team.member_role_updated'
  | 'document.created'
  | 'document.updated'
  | 'message.sent'
  | 'notification.created';

export interface DomainEvent<T = Record<string, unknown>> {
  type: DomainEventType;
  actorId: string;
  entityType: string;
  entityId: string;
  summary: string;
  projectId?: string;
  teamId?: string;
  recipientIds?: string[];
  payload: T;
  occurredAt: Date;
}

export type DomainEventObserver = (
  event: DomainEvent,
) => Promise<void> | void;

/**
 * Observer Pattern: Central in-process event bus decoupling domain services
 * from side-effects (activity logging, notifications, real-time WebSocket broadcasts).
 */
@Injectable()
export class DomainEventBus {
  private readonly logger = new Logger(DomainEventBus.name);
  private readonly observers = new Map<string, Set<DomainEventObserver>>();
  private readonly wildcardObservers = new Set<DomainEventObserver>();

  subscribe(
    eventType: DomainEventType | '*',
    observer: DomainEventObserver,
  ): () => void {
    if (eventType === '*') {
      this.wildcardObservers.add(observer);
      return () => this.wildcardObservers.delete(observer);
    }

    const set = this.observers.get(eventType) ?? new Set<DomainEventObserver>();
    set.add(observer);
    this.observers.set(eventType, set);
    return () => set.delete(observer);
  }

  async publish<T = Record<string, unknown>>(
    event: Omit<DomainEvent<T>, 'occurredAt'>,
  ): Promise<void> {
    const fullEvent: DomainEvent<T> = {
      ...event,
      occurredAt: new Date(),
    };

    const specific = this.observers.get(event.type) ?? new Set();
    const allObservers = [...specific, ...this.wildcardObservers];

    await Promise.allSettled(
      allObservers.map(async (observer) => {
        try {
          await observer(fullEvent as DomainEvent);
        } catch (err) {
          this.logger.error(
            `Observer failed for event ${event.type}`,
            err instanceof Error ? err.stack : String(err),
          );
        }
      }),
    );
  }
}
