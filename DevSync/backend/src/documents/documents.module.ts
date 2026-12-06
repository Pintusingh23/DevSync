import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { DOCUMENTS_REPOSITORY } from './repositories/documents.repository.interface';
import { PrismaDocumentsRepository } from './repositories/prisma-documents.repository';

@Module({
  imports: [ProjectsModule],
  controllers: [DocumentsController],
  providers: [
    DocumentsService,
    {
      provide: DOCUMENTS_REPOSITORY,
      useClass: PrismaDocumentsRepository,
    },
  ],
  exports: [DocumentsService],
})
export class DocumentsModule {}
