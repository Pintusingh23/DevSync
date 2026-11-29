import { Document } from '@prisma/client';

export const DOCUMENTS_REPOSITORY = Symbol('DOCUMENTS_REPOSITORY');

export interface CreateDocumentInput {
  title: string;
  content?: string;
  projectId: string;
  authorId: string;
}

export interface UpdateDocumentInput {
  title?: string;
  content?: string;
  lastEditedById: string;
}

export interface IDocumentsRepository {
  create(data: CreateDocumentInput): Promise<Document>;
  findByProject(projectId: string): Promise<Document[]>;
  findAll(userId: string): Promise<Document[]>;
  findById(id: string): Promise<Document | null>;
  update(id: string, data: UpdateDocumentInput): Promise<Document>;
  delete(id: string): Promise<void>;
}
