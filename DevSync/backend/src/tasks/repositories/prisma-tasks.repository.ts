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
import { memoryProjects, memoryTasks } from '../../common/memory-store';

@Injectable()
export class PrismaTasksRepository implements ITasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateTaskInput): Promise<Task> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.task.create({
          data,
          include: {
            project: true,
            assignee: true,
            reporter: true,
          },
        });
      } catch {}
    }

    const proj = memoryProjects.get(data.projectId);
    const t: any = {
      id: randomUUID(),
      title: data.title,
      description: data.description || null,
      status: data.status || TaskStatus.TODO,
      priority: data.priority || TaskPriority.MEDIUM,
      projectId: data.projectId,
      assigneeId: data.assigneeId || 'default-owner',
      reporterId: data.reporterId || 'default-owner',
      dueDate: data.dueDate || null,
      tags: data.tags || [],
      position: data.position || 0,
      createdAt: new Date(),
      updatedAt: new Date(),
      project: proj
        ? { id: proj.id, name: proj.name, key: proj.key, teamId: proj.teamId }
        : { id: data.projectId, name: 'Project', key: 'PRJ', teamId: '' },
      assignee: {
        id: data.assigneeId || 'default-owner',
        name: 'Pintu Singh',
        email: 'pintusingh09283@gmail.com',
      },
      reporter: {
        id: data.reporterId || 'default-owner',
        name: 'Pintu Singh',
        email: 'pintusingh09283@gmail.com',
      },
    };
    memoryTasks.set(t.id, t);
    return t;
  }

  async findFiltered(filter: TaskFilterInput): Promise<Task[]> {
    if (this.prisma.isConnected) {
      try {
        const where: any = {};
        if (filter.projectId) where.projectId = filter.projectId;
        if (filter.status) where.status = filter.status;
        if (filter.priority) where.priority = filter.priority;
        if (filter.assigneeId) where.assigneeId = filter.assigneeId;
        if (filter.search) {
          where.OR = [
            { title: { contains: filter.search, mode: 'insensitive' } },
            { description: { contains: filter.search, mode: 'insensitive' } },
          ];
        }
        return await this.prisma.task.findMany({
          where,
          include: {
            project: true,
            assignee: true,
            reporter: true,
          },
          orderBy: { createdAt: 'desc' },
        });
      } catch {}
    }

    const list = Array.from(memoryTasks.values());
    return (list
      .filter((t) => {
        if (filter.projectId && t.projectId !== filter.projectId) return false;
        if (filter.status && t.status !== filter.status) return false;
        if (filter.priority && t.priority !== filter.priority) return false;
        if (filter.assigneeId && t.assigneeId !== filter.assigneeId) return false;
        if (
          filter.search &&
          !t.title.toLowerCase().includes(filter.search.toLowerCase()) &&
          !(t.description || '').toLowerCase().includes(filter.search.toLowerCase())
        ) {
          return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())) as any;
  }

  async findById(id: string): Promise<Task | null> {
    if (this.prisma.isConnected) {
      try {
        const found = await this.prisma.task.findUnique({
          where: { id },
          include: { project: true, assignee: true, reporter: true },
        });
        if (found) return found;
      } catch {}
    }
    return (memoryTasks.get(id) || null) as any;
  }

  async update(id: string, data: UpdateTaskInput): Promise<Task> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.task.update({
          where: { id },
          data,
          include: { project: true, assignee: true, reporter: true },
        });
      } catch {}
    }

    const t = memoryTasks.get(id);
    if (t) {
      if (data.title) t.title = data.title;
      if (data.description !== undefined) t.description = data.description;
      if (data.status) t.status = data.status;
      if (data.priority) t.priority = data.priority;
      if (data.dueDate !== undefined) t.dueDate = data.dueDate;
      if (data.tags) t.tags = data.tags;
      if (data.position !== undefined) t.position = data.position;
      t.updatedAt = new Date();
    }
    return t as any;
  }

  async delete(id: string): Promise<void> {
    if (this.prisma.isConnected) {
      try {
        await this.prisma.task.delete({ where: { id } });
      } catch {}
    }
    memoryTasks.delete(id);
  }
}
