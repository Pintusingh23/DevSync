import { Module } from '@nestjs/common';
import { TeamsModule } from '../teams/teams.module';
import { ProjectsController } from './projects.controller';
import { ProjectsService } from './projects.service';
import { PrismaProjectsRepository } from './repositories/prisma-projects.repository';
import { PROJECTS_REPOSITORY } from './repositories/projects.repository.interface';

@Module({
  imports: [TeamsModule],
  controllers: [ProjectsController],
  providers: [
    ProjectsService,
    {
      provide: PROJECTS_REPOSITORY,
      useClass: PrismaProjectsRepository,
    },
  ],
  exports: [ProjectsService, PROJECTS_REPOSITORY],
})
export class ProjectsModule {}
