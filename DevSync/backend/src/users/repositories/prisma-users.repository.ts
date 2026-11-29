import { Injectable } from '@nestjs/common';
import { User, UserRole } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateUserInput,
  IUsersRepository,
  SafeUser,
  UpdateUserInput,
} from './users.repository.interface';
import { randomUUID } from 'crypto';

const SAFE_USER_SELECT = {
  id: true,
  email: true,
  name: true,
  avatarUrl: true,
  jobTitle: true,
  bio: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

@Injectable()
export class PrismaUsersRepository implements IUsersRepository {
  // In-memory memory bank for instant zero-config signups & logins
  private memoryUsers = new Map<string, User>();

  constructor(private readonly prisma: PrismaService) {
    // Seed default admin user
    const defaultUser: User = {
      id: randomUUID(),
      email: 'pintusingh09283@gmail.com',
      // bcrypt hash for "Pintu@123"
      passwordHash: '$2b$10$id50hoo9c3IMLavtgDjKWuLJEJi/MdFZ0vI68ffL2tHGuudTmztHC',
      name: 'Pintu Singh',
      avatarUrl: null,
      jobTitle: 'Lead Developer',
      bio: 'DevSync Workspace Admin',
      role: UserRole.ADMIN,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.memoryUsers.set(defaultUser.email.toLowerCase(), defaultUser);
  }

  async findById(id: string): Promise<SafeUser | null> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.user.findUnique({
          where: { id },
          select: SAFE_USER_SELECT,
        });
      } catch {}
    }

    for (const u of this.memoryUsers.values()) {
      if (u.id === id) {
        return this.toSafeUser(u);
      }
    }
    return null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalized = email.toLowerCase();
    if (this.prisma.isConnected) {
      try {
        const found = await this.prisma.user.findUnique({ where: { email: normalized } });
        if (found) return found;
      } catch {}
    }

    return this.memoryUsers.get(normalized) || null;
  }

  async findAll(search?: string): Promise<SafeUser[]> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.user.findMany({
          where: search
            ? {
                OR: [
                  { name: { contains: search, mode: 'insensitive' } },
                  { email: { contains: search, mode: 'insensitive' } },
                ],
              }
            : undefined,
          select: SAFE_USER_SELECT,
          orderBy: { name: 'asc' },
        });
      } catch {}
    }

    const list = Array.from(this.memoryUsers.values());
    return list
      .filter((u) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
      })
      .map((u) => this.toSafeUser(u));
  }

  async create(data: CreateUserInput): Promise<SafeUser> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.user.create({
          data,
          select: SAFE_USER_SELECT,
        });
      } catch {}
    }

    const newUser: User = {
      id: randomUUID(),
      email: data.email.toLowerCase(),
      passwordHash: data.passwordHash,
      name: data.name,
      avatarUrl: null,
      jobTitle: data.jobTitle || null,
      bio: null,
      role: data.role || UserRole.DEVELOPER,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.memoryUsers.set(newUser.email, newUser);
    return this.toSafeUser(newUser);
  }

  async update(id: string, data: UpdateUserInput): Promise<SafeUser> {
    if (this.prisma.isConnected) {
      try {
        return await this.prisma.user.update({
          where: { id },
          data,
          select: SAFE_USER_SELECT,
        });
      } catch {}
    }

    for (const [email, u] of this.memoryUsers.entries()) {
      if (u.id === id) {
        const updated: User = {
          ...u,
          name: data.name ?? u.name,
          jobTitle: data.jobTitle ?? u.jobTitle,
          bio: data.bio ?? u.bio,
          avatarUrl: data.avatarUrl ?? u.avatarUrl,
          updatedAt: new Date(),
        };
        this.memoryUsers.set(email, updated);
        return this.toSafeUser(updated);
      }
    }
    throw new Error('User not found');
  }

  private toSafeUser(user: User): SafeUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl,
      jobTitle: user.jobTitle,
      bio: user.bio,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}
