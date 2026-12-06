import { Team, TeamMember, UserRole } from '@prisma/client';

export const TEAMS_REPOSITORY = Symbol('TEAMS_REPOSITORY');

export interface CreateTeamInput {
  name: string;
  slug: string;
  description?: string;
  ownerId: string;
}

export interface ITeamsRepository {
  create(data: CreateTeamInput): Promise<Team>;
  findForUser(userId: string): Promise<Team[]>;
  findById(id: string): Promise<Team | null>;
  isMember(teamId: string, userId: string): Promise<boolean>;
  getMembership(teamId: string, userId: string): Promise<TeamMember | null>;
  addMember(teamId: string, userId: string, role: UserRole): Promise<TeamMember>;
  updateMemberRole(
    teamId: string,
    userId: string,
    role: UserRole,
  ): Promise<TeamMember>;
  removeMember(teamId: string, userId: string): Promise<void>;
}
