import { Injectable } from '@nestjs/common';
import { ActivityLog } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  ActivityQueryFilter,
  CreateActivityInput,
  IActivityRepository,
} from './activity.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class PrismaActivityRepository implements IActivityRepository {
  private memoryLogs: any[] = [];

  constructor(private readonly prisma: PrismaService) {
    this.memoryLogs.push({
      id: randomUUID(),
      action: 'project.created',
      entityType: 'Project',
      entityId: 'e4a012c4-85df-41c7-a517-c546815a20f1',
      summary: 'Created project "DevSync Core Platform"',
      createdAt: new Date(),
      user: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
      project: { id: 'e4a012c4-85df-41c7-a517-c546815a20f1', name: 'DevSync Core Platform', key: 'DEV' },
    });
  }

  async create(data: CreateActivityInput): Promise<ActivityLog> {
    const item: any = {
      id: randomUUID(),
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId,
      summary: data.summary,
      createdAt: new Date(),
      user: { id: data.userId, name: 'Developer', email: 'dev@devsync.dev' },
      project: data.projectId ? { id: data.projectId, name: 'Project', key: 'DEV' } : null,
    };
    this.memoryLogs.unshift(item);
    return item;
  }

  async findRecent(filter: ActivityQueryFilter): Promise<ActivityLog[]> {
    return this.memoryLogs.slice(0, filter.limit || 50);
  }
}
