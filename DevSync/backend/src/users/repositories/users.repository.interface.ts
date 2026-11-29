import { User, UserRole } from '@prisma/client';

export const USERS_REPOSITORY = Symbol('USERS_REPOSITORY');

export interface SafeUser {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  jobTitle: string | null;
  bio: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateUserInput {
  email: string;
  passwordHash: string;
  name: string;
  role?: UserRole;
  jobTitle?: string;
}

export interface UpdateUserInput {
  name?: string;
  avatarUrl?: string;
  jobTitle?: string;
  bio?: string;
  role?: UserRole;
}

export interface IUsersRepository {
  findById(id: string): Promise<SafeUser | null>;
  findByEmail(email: string): Promise<User | null>;
  findAll(search?: string): Promise<SafeUser[]>;
  create(data: CreateUserInput): Promise<SafeUser>;
  update(id: string, data: UpdateUserInput): Promise<SafeUser>;
}
