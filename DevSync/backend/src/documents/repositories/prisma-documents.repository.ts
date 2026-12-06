import { Injectable } from '@nestjs/common';
import { Document } from '@prisma/client';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateDocumentInput,
  IDocumentsRepository,
  UpdateDocumentInput,
} from './documents.repository.interface';
import { randomUUID } from 'crypto';

@Injectable()
export class PrismaDocumentsRepository implements IDocumentsRepository {
  private memoryDocs = new Map<string, any>();

  constructor(private readonly prisma: PrismaService) {
    const d1 = {
      id: randomUUID(),
      title: 'DevSync Architecture Spec',
      content: '# DevSync Architecture Spec\n\n- Modular Monolith (NestJS)\n- Socket.IO WebSockets\n- Observer Domain Events\n- React 19 Client SPA',
      projectId: 'e4a012c4-85df-41c7-a517-c546815a20f1',
      authorId: 'default-owner',
      lastEditedById: 'default-owner',
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      project: { id: 'e4a012c4-85df-41c7-a517-c546815a20f1', name: 'DevSync Core Platform', key: 'DEV', teamId: '' },
      author: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
      lastEditedBy: { id: 'default-owner', name: 'Pintu Singh', email: 'pintusingh09283@gmail.com' },
    };
    this.memoryDocs.set(d1.id, d1);
  }

  async create(data: CreateDocumentInput): Promise<Document> {
    const doc: any = {
      id: randomUUID(),
      title: data.title,
      content: data.content || '',
      projectId: data.projectId,
      authorId: data.authorId,
      lastEditedById: data.authorId,
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      project: { id: data.projectId, name: 'Project', key: 'PRJ' },
      author: { id: data.authorId, name: 'Author', email: 'author@devsync.dev' },
      lastEditedBy: { id: data.authorId, name: 'Author', email: 'author@devsync.dev' },
    };
    this.memoryDocs.set(doc.id, doc);
    return doc;
  }

  async findByProject(projectId: string): Promise<Document[]> {
    return Array.from(this.memoryDocs.values()).filter((d) => d.projectId === projectId);
  }

  async findAll(userId: string): Promise<Document[]> {
    return Array.from(this.memoryDocs.values());
  }

  async findById(id: string): Promise<Document | null> {
    return this.memoryDocs.get(id) || null;
  }

  async update(id: string, data: UpdateDocumentInput): Promise<Document> {
    const doc = this.memoryDocs.get(id);
    if (doc) {
      if (data.title) doc.title = data.title;
      if (data.content !== undefined) doc.content = data.content;
      doc.lastEditedById = data.lastEditedById;
      doc.version += 1;
      doc.updatedAt = new Date();
    }
    return doc;
  }

  async delete(id: string): Promise<void> {
    this.memoryDocs.delete(id);
  }
}
