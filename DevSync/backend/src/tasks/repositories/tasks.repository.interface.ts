import { Task, TaskPriority, TaskStatus } from '@prisma/client';

export const TASKS_REPOSITORY = Symbol('TASKS_REPOSITORY');

export interface CreateTaskInput {
  title: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId: string;
  assigneeId?: string;
  reporterId: string;
  dueDate?: Date;
  tags?: string[];
  position?: number;
}

export interface UpdateTaskInput {
  title?: string;
  description?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string | null;
  dueDate?: Date | null;
  tags?: string[];
  position?: number;
}

export interface TaskFilterInput {
  userId: string;
  projectId?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  assigneeId?: string;
  search?: string;
}

export interface ITasksRepository {
  create(data: CreateTaskInput): Promise<Task>;
  findFiltered(filter: TaskFilterInput): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  update(id: string, data: UpdateTaskInput): Promise<Task>;
  delete(id: string): Promise<void>;
}
