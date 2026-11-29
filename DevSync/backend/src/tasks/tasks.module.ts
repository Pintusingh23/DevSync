import { Module } from '@nestjs/common';
import { ProjectsModule } from '../projects/projects.module';
import { PrismaTasksRepository } from './repositories/prisma-tasks.repository';
import { TASKS_REPOSITORY } from './repositories/tasks.repository.interface';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';

@Module({
  imports: [ProjectsModule],
  controllers: [TasksController],
  providers: [
    TasksService,
    {
      provide: TASKS_REPOSITORY,
      useClass: PrismaTasksRepository,
    },
  ],
  exports: [TasksService, TASKS_REPOSITORY],
})
export class TasksModule {}
