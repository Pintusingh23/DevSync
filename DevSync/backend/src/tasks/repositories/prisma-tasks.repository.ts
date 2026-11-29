import { Injectable } from '@nestjs/common';
import { Task, TaskPriority, TaskStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateTaskInput,
  ITasksRepository,
  TaskFilterInput,
  UpdateTaskInput,
} from './tasks.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class PrismaTasksRepository implements ITasksRepository {
  private memoryTasks = new Map<string, any>();

  constructor(private readonly prisma: PrismaService) {
    const t1 = {
      id: randomUUID(),
      title: 'Build dark-themed SaaS dashboard',
      description: 'Implement responsive views, navigation sidebar, and cards',
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      projectId: 'e4a012c4-85df-41c7-a517-c546815a20f1',
      assigneeId: 'default-owner',
      reporterId: 'default-owner',
      tags: ['Frontend', 'UI'],
      position: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      project: { id: 'e4a012c4-85df-41c7-a517-c546815a20f1', name: 'DevSync Core Platform', key: 'DEV', teamId: 'd9b015b6-79cf-49b8-b80c-a636906a19f4' },
      assignee: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
      reporter: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    };
    const t2 = {
      id: randomUUID(),
      title: 'Real-time WebSocket Chat & Presence',
      description: 'Connect Socket.IO rooms to project channels',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      projectId: 'e4a012c4-85df-41c7-a517-c546815a20f1',
      assigneeId: 'default-owner',
      reporterId: 'default-owner',
      tags: ['Backend', 'WebSockets'],
      position: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      project: { id: 'e4a012c4-85df-41c7-a517-c546815a20f1', name: 'DevSync Core Platform', key: 'DEV', teamId: 'd9b015b6-79cf-49b8-b80c-a636906a19f4' },
      assignee: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
      reporter: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    };
    this.memoryTasks.set(t1.id, t1);
    this.memoryTasks.set(t2.id, t2);
  }

  async create(data: CreateTaskInput): Promise<Task> {
    const t: any = {
      id: randomUUID(),
      title: data.title,
      description: data.description || null,
      status: data.status || TaskStatus.TODO,
      priority: data.priority || TaskPriority.MEDIUM,
      projectId: data.projectId,
      assigneeId: data.assigneeId || null,
      reporterId: data.reporterId,
      tags: data.tags || [],
      position: data.position || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      project: { id: data.projectId, name: 'Project', key: 'PRJ', teamId: '' },
      assignee: { id: data.assigneeId, name: 'Assignee', email: 'assignee@devsync.dev' },
      reporter: { id: data.reporterId, name: 'Reporter', email: 'reporter@devsync.dev' },
    };
    this.memoryTasks.set(t.id, t);
    return t;
  }

  async findFiltered(filter: TaskFilterInput): Promise<Task[]> {
    const list = Array.from(this.memoryTasks.values());
    return list.filter((t) => {
      if (filter.projectId && t.projectId !== filter.projectId) return false;
      if (filter.status && t.status !== filter.status) return false;
      if (filter.priority && t.priority !== filter.priority) return false;
      if (filter.search && !t.title.toLowerCase().includes(filter.search.toLowerCase())) return false;
      return true;
    });
  }

  async findById(id: string): Promise<Task | null> {
    return this.memoryTasks.get(id) || null;
  }

  async update(id: string, data: UpdateTaskInput): Promise<Task> {
    const t = this.memoryTasks.get(id);
    if (t) {
      if (data.title) t.title = data.title;
      if (data.description !== undefined) t.description = data.description;
      if (data.status) t.status = data.status;
      if (data.priority) t.priority = data.priority;
      t.updatedAt = new Date();
    }
    return t;
  }

  async delete(id: string): Promise<void> {
    this.memoryTasks.delete(id);
  }
}
