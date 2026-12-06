import {
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DomainEventBus } from '../events/domain-event-bus.service';
import {
  IProjectsRepository,
  PROJECTS_REPOSITORY,
} from '../projects/repositories/projects.repository.interface';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import {
  DOCUMENTS_REPOSITORY,
  IDocumentsRepository,
} from './repositories/documents.repository.interface';

@Injectable()
export class DocumentsService {
  constructor(
    @Inject(DOCUMENTS_REPOSITORY)
    private readonly documentsRepository: IDocumentsRepository,
    @Inject(PROJECTS_REPOSITORY)
    private readonly projectsRepository: IProjectsRepository,
    private readonly eventBus: DomainEventBus,
  ) {}

  async create(dto: CreateDocumentDto, actorId: string) {
    const hasAccess = await this.projectsRepository.userHasAccess(
      dto.projectId,
      actorId,
    );
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this project');
    }

    const doc = await this.documentsRepository.create({
      title: dto.title.trim(),
      content: dto.content,
      projectId: dto.projectId,
      authorId: actorId,
    });

    await this.eventBus.publish({
      type: 'document.created',
      actorId,
      entityType: 'Document',
      entityId: doc.id,
      projectId: doc.projectId,
      summary: `Created document "${doc.title}"`,
      payload: { title: doc.title },
    });

    return doc;
  }

  findAll(userId: string) {
    return this.documentsRepository.findAll(userId);
  }

  findByProject(projectId: string) {
    return this.documentsRepository.findByProject(projectId);
  }

  async findOne(id: string, userId: string) {
    const doc = await this.documentsRepository.findById(id);
    if (!doc) {
      throw new NotFoundException('Document not found');
    }
    const hasAccess = await this.projectsRepository.userHasAccess(
      doc.projectId,
      userId,
    );
    if (!hasAccess) {
      throw new ForbiddenException('You do not have access to this document');
    }
    return doc;
  }

  async update(id: string, dto: UpdateDocumentDto, actorId: string) {
    const existing = await this.findOne(id, actorId);

    const updated = await this.documentsRepository.update(id, {
      title: dto.title?.trim(),
      content: dto.content,
      lastEditedById: actorId,
    });

    await this.eventBus.publish({
      type: 'document.updated',
      actorId,
      entityType: 'Document',
      entityId: updated.id,
      projectId: updated.projectId,
      recipientIds: existing.authorId !== actorId ? [existing.authorId] : [],
      summary: `Updated document "${updated.title}"`,
      payload: { title: updated.title, version: updated.version },
    });

    return updated;
  }

  async remove(id: string, actorId: string) {
    await this.findOne(id, actorId);
    await this.documentsRepository.delete(id);
    return { deleted: true };
  }
}
