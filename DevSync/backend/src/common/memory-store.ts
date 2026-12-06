import { ProjectStatus, TaskPriority, TaskStatus } from '@prisma/client';

export interface MemoryProject {
  id: string;
  name: string;
  key: string;
  description?: string | null;
  status: ProjectStatus;
  teamId: string;
  createdById: string;
  startDate?: Date | null;
  dueDate?: Date | null;
  createdAt: Date;
  updatedAt: Date;
  team?: any;
  createdBy?: any;
}

export interface MemoryTask {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  projectId: string;
  assigneeId?: string | null;
  reporterId: string;
  dueDate?: Date | null;
  tags: string[];
  position: number;
  createdAt: Date;
  updatedAt: Date;
  project?: any;
  assignee?: any;
  reporter?: any;
}

const defaultProjectId = 'e4a012c4-85df-41c7-a517-c546815a20f1';
const defaultTeamId = 'd9b015b6-79cf-49b8-b80c-a636906a19f4';

export const memoryProjects = new Map<string, MemoryProject>([
  [
    defaultProjectId,
    {
      id: defaultProjectId,
      name: 'DevSync Core Platform',
      key: 'DEV',
      description: 'Main collaborative workspace and developer tools',
      status: ProjectStatus.ACTIVE,
      teamId: defaultTeamId,
      createdById: 'default-owner',
      createdAt: new Date(),
      updatedAt: new Date(),
      team: { id: defaultTeamId, name: 'Engineering', slug: 'engineering' },
      createdBy: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    },
  ],
]);

export const memoryTasks = new Map<string, MemoryTask>([
  [
    'task-seed-1',
    {
      id: 'task-seed-1',
      title: 'Build dark-themed SaaS dashboard',
      description: 'Implement responsive views, navigation sidebar, and cards',
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      projectId: defaultProjectId,
      assigneeId: 'default-owner',
      reporterId: 'default-owner',
      tags: ['Frontend', 'UI'],
      position: 0,
      createdAt: new Date(Date.now() - 3600000 * 2),
      updatedAt: new Date(),
      project: { id: defaultProjectId, name: 'DevSync Core Platform', key: 'DEV', teamId: defaultTeamId },
      assignee: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
      reporter: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    },
  ],
  [
    'task-seed-2',
    {
      id: 'task-seed-2',
      title: 'Real-time WebSocket Chat & Presence',
      description: 'Connect Socket.IO rooms to project channels',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.URGENT,
      projectId: defaultProjectId,
      assigneeId: 'default-owner',
      reporterId: 'default-owner',
      tags: ['Backend', 'WebSockets'],
      position: 1,
      createdAt: new Date(Date.now() - 3600000),
      updatedAt: new Date(),
      project: { id: defaultProjectId, name: 'DevSync Core Platform', key: 'DEV', teamId: defaultTeamId },
      assignee: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
      reporter: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    },
  ],
]);
