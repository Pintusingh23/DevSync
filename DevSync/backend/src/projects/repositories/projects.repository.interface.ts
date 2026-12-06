import { Project, ProjectStatus } from '@prisma/client';

export const PROJECTS_REPOSITORY = Symbol('PROJECTS_REPOSITORY');

export interface CreateProjectInput {
  name: string;
  key: string;
  description?: string;
  status?: ProjectStatus;
  teamId: string;
  createdById: string;
  startDate?: Date;
  dueDate?: Date;
}

export interface UpdateProjectInput {
  name?: string;
  description?: string;
  status?: ProjectStatus;
  startDate?: Date | null;
  dueDate?: Date | null;
}

export interface IProjectsRepository {
  create(data: CreateProjectInput): Promise<Project>;
  findForUser(userId: string): Promise<Project[]>;
  findById(id: string): Promise<Project | null>;
  update(id: string, data: UpdateProjectInput): Promise<Project>;
  delete(id: string): Promise<void>;
  userHasAccess(projectId: string, userId: string): Promise<boolean>;
}
