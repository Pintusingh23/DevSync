import { Injectable } from '@nestjs/common';
import { Message } from '@prisma/client';
import { PrismaService } from '../common/prisma/prisma.service';
import { randomUUID } from 'crypto';

export interface CreateMessageInput {
  conversationId: string;
  content: string;
  senderId: string;
  teamId?: string;
  projectId?: string;
}

@Injectable()
export class ChatRepository {
  private memoryMessages: any[] = [];

  constructor(private readonly prisma: PrismaService) {
    this.memoryMessages.push({
      id: randomUUID(),
      conversationId: 'project-e4a012c4-85df-41c7-a517-c546815a20f1',
      content: 'Welcome to DevSync team chat! Instant WebSockets are active.',
      senderId: 'default-owner',
      createdAt: new Date().toISOString(),
      sender: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    });
  }

  async createMessage(data: CreateMessageInput): Promise<Message> {
    const msg: any = {
      id: randomUUID(),
      conversationId: data.conversationId,
      content: data.content,
      senderId: data.senderId,
      teamId: data.teamId || null,
      projectId: data.projectId || null,
      createdAt: new Date().toISOString(),
      sender: { id: data.senderId, name: 'Developer', email: 'dev@devsync.dev' },
    };
    this.memoryMessages.push(msg);
    return msg;
  }

  async findMessages(
    conversationId: string,
    limit = 50,
    before?: string,
  ): Promise<Message[]> {
    return this.memoryMessages.filter((m) => m.conversationId === conversationId);
  }
}
