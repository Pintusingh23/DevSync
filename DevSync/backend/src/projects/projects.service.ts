import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ProjectStatus } from '@prisma/client';
import { DomainEventBus } from '../events/domain-event-bus.service';
import {
  ITeamsRepository,
  TEAMS_REPOSITORY,
} from '../teams/repositories/teams.repository.interface';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import {
  IProjectsRepository,
  PROJECTS_REPOSITORY,
} from './repositories/projects.repository.interface';

@Injectable()
export class ProjectsService {
  constructor(
    @Inject(PROJECTS_REPOSITORY)
    private readonly projectsRepository: IProjectsRepository,
    @Inject(TEAMS_REPOSITORY)
    private readonly teamsRepository: ITeamsRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async create(dto: CreateProjectDto, actorId: string) {
    const isMember = await this.teamsRepository.isMember(dto.teamId, actorId);
    const team = await this.teamsRepository.findById(dto.teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    if (!isMember && team.ownerId !== actorId) {
      throw new ForbiddenException(
        'You must be a member of the team to create a project',
      );
    }

    const generatedKey =
      dto.key?.toUpperCase().replace(/[^A-Z0-9]/g, '') ||
      dto.name
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 4) ||
      'PRJ';

    const project = await this.projectsRepository.create({
      name: dto.name.trim(),
      key: `${generatedKey}-${Math.floor(10 + Math.random() * 90)}`.slice(
        0,
        10,
      ),
      description: dto.description?.trim(),
      status: dto.status ?? ProjectStatus.ACTIVE,
      teamId: dto.teamId,
      createdById: actorId,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });

    await this.eventBus.publish({
      type: 'project.created',
      actorId,
      entityType: 'Project',
      entityId: project.id,
      projectId: project.id,
      teamId: project.teamId,
      summary: `Created project "${project.name}"`,
      payload: { name: project.name, key: project.key, status: project.status },
    });

    return project;
  }

  findAllForUser(userId: string) {
    return this.projectsRepository.findForUser(userId);
  }

  async findOneForUser(id: string, userId: string) {
    const project = await this.projectsRepository.findById(id);
    if (!project) {
      throw new NotFoundException('Project not found');
    }
    const hasAccess = await this.projectsRepository.userHasAccess(id, userId);
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this project');
    }
    return project;
  }

  async update(id: string, dto: UpdateProjectDto, actorId: string) {
    await this.findOneForUser(id, actorId);
    const updated = await this.projectsRepository.update(id, {
      name: dto.name?.trim(),
      description: dto.description?.trim(),
      status: dto.status,
      startDate: dto.startDate ? new Date(dto.startDate) : undefined,
      dueDate: dto.dueDate ? new Date(dto.dueDate) : undefined,
    });

    await this.eventBus.publish({
      type: 'project.updated',
      actorId,
      entityType: 'Project',
      entityId: updated.id,
      projectId: updated.id,
      teamId: updated.teamId,
      summary: `Updated project "${updated.name}"`,
      payload: { ...dto },
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    const project = await this.findOneForUser(id, actorId);
    await this.projectsRepository.delete(id);

    await this.eventBus.publish({
      type: 'project.deleted',
      actorId,
      entityType: 'Project',
      entityId: id,
      teamId: project.teamId,
      summary: `Deleted project "${project.name}"`,
      payload: { name: project.name },
    });

    return { deleted: true };
  }
}
