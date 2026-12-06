import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { DomainEvent, DomainEventBus } from '../events/domain-event-bus.service';
import {
  ACTIVITY_REPOSITORY,
  ActivityQueryFilter,
  IActivityRepository,
} from './repositories/activity.repository.interface';

/**
 * Observer Pattern + SRP: Subscribes to domain events on the bus
 * and persists immutable audit trail entries.
 */
@Injectable()
export class ActivityService implements OnModuleInit {
  constructor(
    @Inject(ACTIVITY_REPOSITORY)
    private readonly activityRepository: IActivityRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  onModuleInit(): void {
    this.eventBus.subscribe('*', (event) => this.recordEvent(event));
  }

  async recordEvent(event: DomainEvent): Promise<void> {
    if (event.type === 'notification.created') return;
    await this.activityRepository.create({
      action: event.type,
      entityType: event.entityType,
      entityId: event.entityId,
      summary: event.summary,
      metadata: event.payload,
      userId: event.actorId,
      projectId: event.projectId,
      teamId: event.teamId,
    });
  }

  findRecent(filter: ActivityQueryFilter) {
    return this.activityRepository.findRecent(filter);
  }
}
