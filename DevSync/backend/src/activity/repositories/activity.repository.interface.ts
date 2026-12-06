import { ActivityLog } from '@prisma/client';

export const ACTIVITY_REPOSITORY = Symbol('ACTIVITY_REPOSITORY');

export interface CreateActivityInput {
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  userId: string;
  projectId?: string;
  teamId?: string;
}

export interface ActivityQueryFilter {
  projectId?: string;
  teamId?: string;
  limit?: number;
}

export interface IActivityRepository {
  create(data: CreateActivityInput): Promise<ActivityLog>;
  findRecent(filter: ActivityQueryFilter): Promise<ActivityLog[]>;
}
