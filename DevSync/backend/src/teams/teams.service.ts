import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { DomainEventBus } from '../events/domain-event-bus.service';
import {
  IUsersRepository,
  USERS_REPOSITORY,
} from '../users/repositories/users.repository.interface';
import {
  AddTeamMemberDto,
  UpdateTeamMemberRoleDto,
} from './dto/add-team-member.dto';
import { CreateTeamDto } from './dto/create-team.dto';
import {
  ITeamsRepository,
  TEAMS_REPOSITORY,
} from './repositories/teams.repository.interface';

@Injectable()
export class TeamsService {
  constructor(
    @Inject(TEAMS_REPOSITORY)
    private readonly teamsRepository: ITeamsRepository,
    @Inject(USERS_REPOSITORY)
    private readonly usersRepository: IUsersRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async create(dto: CreateTeamDto, actorId: string) {
    const baseSlug = dto.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug || 'team'}-${Math.random().toString(36).slice(2, 7)}`;

    const team = await this.teamsRepository.create({
      name: dto.name.trim(),
      slug,
      description: dto.description?.trim(),
      ownerId: actorId,
    });

    await this.eventBus.publish({
      type: 'team.created',
      actorId,
      entityType: 'Team',
      entityId: team.id,
      teamId: team.id,
      summary: `Created team "${team.name}"`,
      payload: { name: team.name },
    });

    return team;
  }

  findForUser(userId: string) {
    return this.teamsRepository.findForUser(userId);
  }

  async findByIdForUser(teamId: string, userId: string) {
    const team = await this.teamsRepository.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    const isMember = await this.teamsRepository.isMember(teamId, userId);
    if (!isMember && team.ownerId !== userId) {
      throw new ForbiddenException('You are not a member of this team');
    }
    return team;
  }

  async addMember(teamId: string, dto: AddTeamMemberDto, actorId: string) {
    await this.assertAdminOrManager(teamId, actorId);

    let targetUserId = dto.userId;
    if (!targetUserId && dto.email) {
      const user = await this.usersRepository.findByEmail(
        dto.email.toLowerCase(),
      );
      if (!user) {
        throw new NotFoundException(
          `No user found with email ${dto.email}`,
        );
      }
      targetUserId = user.id;
    }

    if (!targetUserId) {
      throw new BadRequestException('Either userId or email must be provided');
    }

    const existing = await this.teamsRepository.getMembership(
      teamId,
      targetUserId,
    );
    if (existing) {
      throw new ConflictException('User is already a member of this team');
    }

    const member = await this.teamsRepository.addMember(
      teamId,
      targetUserId,
      dto.role ?? UserRole.DEVELOPER,
    );

    const team = await this.teamsRepository.findById(teamId);
    await this.eventBus.publish({
      type: 'team.member_added',
      actorId,
      entityType: 'TeamMember',
      entityId: member.id,
      teamId,
      recipientIds: [targetUserId],
      summary: `Added member to team "${team?.name ?? teamId}"`,
      payload: { userId: targetUserId, role: member.role },
    });

    return member;
  }

  async updateMemberRole(
    teamId: string,
    targetUserId: string,
    dto: UpdateTeamMemberRoleDto,
    actorId: string,
  ) {
    await this.assertAdminOrManager(teamId, actorId);
    const updated = await this.teamsRepository.updateMemberRole(
      teamId,
      targetUserId,
      dto.role,
    );

    await this.eventBus.publish({
      type: 'team.member_role_updated',
      actorId,
      entityType: 'TeamMember',
      entityId: updated.id,
      teamId,
      recipientIds: [targetUserId],
      summary: `Updated team member role to ${dto.role}`,
      payload: { userId: targetUserId, role: dto.role },
    });

    return updated;
  }

  async removeMember(teamId: string, targetUserId: string, actorId: string) {
    await this.assertAdminOrManager(teamId, actorId);
    const team = await this.teamsRepository.findById(teamId);
    if (team?.ownerId === targetUserId) {
      throw new BadRequestException('Cannot remove the team owner');
    }
    await this.teamsRepository.removeMember(teamId, targetUserId);
    return { removed: true };
  }

  private async assertAdminOrManager(teamId: string, userId: string) {
    const team = await this.teamsRepository.findById(teamId);
    if (!team) {
      throw new NotFoundException('Team not found');
    }
    if (team.ownerId === userId) return;
    const membership = await this.teamsRepository.getMembership(teamId, userId);
    if (
      !membership ||
      (membership.role !== UserRole.ADMIN &&
        membership.role !== UserRole.MANAGER)
    ) {
      throw new ForbiddenException(
        'Only team admins or managers can manage members',
      );
    }
  }
}
