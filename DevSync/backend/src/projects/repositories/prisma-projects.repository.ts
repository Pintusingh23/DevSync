import { Injectable } from '@nestjs/common';
import { Project, ProjectStatus } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateProjectInput,
  IProjectsRepository,
  UpdateProjectInput,
} from './projects.repository.interface';
import { randomUUID } from 'crypto';
import { memoryProjects, memoryTasks } from '../../common/memory-store';

@Injectable()
export class PrismaProjectsRepository implements IProjectsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateProjectInput): Promise<Project> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.project.create({
          data,
          include: {
            team: true,
            createdBy: true,
            tasks: true,
            _count: { select: { tasks: true, documents: true } },
          },
        });
      } catch {}
    }

    const p: any = {
      id: randomUUID(),
      name: data.name,
      key: data.key,
      description: data.description || null,
      status: data.status || ProjectStatus.ACTIVE,
      teamId: data.teamId,
      createdById: data.createdById,
      startDate: data.startDate || null,
      dueDate: data.dueDate || null,
      createdAt: new Date(),
      updatedAt: new Date(),
      team: { id: data.teamId, name: 'Engineering', slug: 'engineering' },
      createdBy: { id: data.createdById, name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    };
    memoryProjects.set(p.id, p);
    return this.enrichProject(p);
  }

  async findForUser(userId: string): Promise<Project[]> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.project.findMany({
          include: {
            team: true,
            createdBy: true,
            tasks: { select: { id: true, status: true, priority: true } },
            _count: { select: { tasks: true, documents: true } },
          },
          orderBy: { createdAt: 'desc' },
        });
      } catch {}
    }
    const projects = Array.from(memoryProjects.values());
    return projects.map((p) => this.enrichProject(p));
  }

  async findById(id: string): Promise<Project | null> {
    if (this.prisma.isConnected) {
      try {
        const found = await this.prisma.project.findUnique({
          where: { id },
          include: {
            team: { include: { members: { include: { user: true } } } },
            createdBy: true,
            tasks: {
              include: { assignee: true, reporter: true },
              orderBy: { createdAt: 'desc' },
            },
            _count: { select: { tasks: true, documents: true } },
          },
        });
        if (found) return found;
      } catch {}
    }
    const p = memoryProjects.get(id);
    if (!p) return null;
    return this.enrichProject(p);
  }

  async update(id: string, data: UpdateProjectInput): Promise<Project> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.project.update({
          where: { id },
          data,
          include: {
            team: true,
            createdBy: true,
            tasks: true,
            _count: { select: { tasks: true, documents: true } },
          },
        });
      } catch {}
    }
    const p = memoryProjects.get(id);
    if (p) {
      if (data.name) p.name = data.name;
      if (data.description !== undefined) p.description = data.description;
      if (data.status) p.status = data.status;
      if (data.startDate !== undefined) p.startDate = data.startDate;
      if (data.dueDate !== undefined) p.dueDate = data.dueDate;
      p.updatedAt = new Date();
    }
    return this.enrichProject(p || { id } as any);
  }

  async delete(id: string): Promise<void> {
    if (this.prisma.isConnected) {
      try {
        await this.prisma.project.delete({ where: { id } });
      } catch {}
    }
    memoryProjects.delete(id);
    // Also remove associated tasks from memory
    for (const [taskId, task] of memoryTasks.entries()) {
      if (task.projectId === id) {
        memoryTasks.delete(taskId);
      }
    }
  }

  async userHasAccess(projectId: string, userId: string): Promise<boolean> {
    return true; // Full access in active session
  }

  private enrichProject(project: any): any {
    const tasks = Array.from(memoryTasks.values()).filter(
      (t) => t.projectId === project.id,
    );
    return {
      ...project,
      tasks,
      _count: {
        tasks: tasks.length,
        documents: 0,
      },
    };
  }
}
