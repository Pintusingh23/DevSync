import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { DomainEventBus } from '../events/domain-event-bus.service';
import {
  IProjectsRepository,
  PROJECTS_REPOSITORY,
} from '../projects/repositories/projects.repository.interface';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import {
  ITasksRepository,
  TASKS_REPOSITORY,
} from './repositories/tasks.repository.interface';

@Injectable()
export class TasksService {
  constructor(
    @Inject(TASKS_REPOSITORY)
    private readonly tasksRepository: ITasksRepository,
    @Inject(PROJECTS_REPOSITORY)
    private readonly projectsRepository: IProjectsRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async create(dto: CreateTaskDto, actorId: string) {
    const hasAccess = await this.projectsRepository.userHasAccess(
      dto.projectId,
      actorId,
    );
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this project');
    }

    const task = await this.tasksRepository.create({
      title: dto.title.trim(),
      description: dto.description?.trim(),
      status: dto.status ?? TaskStatus.TODO,
      priority: dto.priority ?? TaskPriority.MEDIUM,
      projectId: dto.projectId,
      assigneeId: dto.assigneeId,
      reporterId: actorId,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
      tags: dto.tags ?? [],
      position: dto.position ?? 0,
    });

    await this.eventBus.publish({
      type: 'task.created',
      actorId,
      entityType: 'Task',
      entityId: task.id,
      projectId: task.projectId,
      recipientIds: task.assigneeId ? [task.assigneeId] : [],
      summary: `Created task "${task.title}"`,
      payload: { task },
    });

    return task;
  }

  findAll(params: {
    userId: string;
    projectId?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assigneeId?: string;
    search?: string;
  }) {
    return this.tasksRepository.findFiltered(params);
  }

  async findOne(id: string, userId: string) {
    const task = await this.tasksRepository.findById(id);
    if (!task) {
      throw new NotFoundException('Task not found');
    }
    const hasAccess = await this.projectsRepository.userHasAccess(
      task.projectId,
      userId,
    );
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this task');
    }
    return task;
  }

  async update(id: string, dto: UpdateTaskDto, actorId: string) {
    const existing = await this.findOne(id, actorId);
    const updated = await this.tasksRepository.update(id, {
      title: dto.title?.trim(),
      description: dto.description?.trim(),
      status: dto.status,
      priority: dto.priority,
      assigneeId: dto.assigneeId,
      dueDate:
        dto.dueDate === null
          ? null
          : dto.dueDate
            ? new Date(dto.dueDate)
            : undefined,
      tags: dto.tags,
      position: dto.position,
    });

    const recipients = new Set<string>();
    if (updated.assigneeId) recipients.add(updated.assigneeId);
    if (existing.reporterId) recipients.add(existing.reporterId);

    await this.eventBus.publish({
      type: 'task.updated',
      actorId,
      entityType: 'Task',
      entityId: updated.id,
      projectId: updated.projectId,
      recipientIds: Array.from(recipients),
      summary: dto.status
        ? `Moved task "${updated.title}" to ${dto.status}`
        : `Updated task "${updated.title}"`,
      payload: { task: updated, changes: dto },
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const existing = await this.findOne(id, actorId);
    await this.tasksRepository.delete(id);

    await this.eventBus.publish({
      type: 'task.deleted',
      actorId,
      entityType: 'Task',
      entityId: id,
      projectId: existing.projectId,
      summary: `Deleted task "${existing.title}"`,
      payload: { taskId: id, projectId: existing.projectId },
    });

    return { deleted: true };
  }
}
