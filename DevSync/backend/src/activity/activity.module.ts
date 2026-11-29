import { Module } from '@nestjs/common';
import { ActivityController } from './activity.controller';
import { ActivityService } from './activity.service';
import { ACTIVITY_REPOSITORY } from './repositories/activity.repository.interface';
import { PrismaActivityRepository } from './repositories/prisma-activity.repository';

@Module({
  controllers: [ActivityController],
  providers: [
    ActivityService,
    {
      provide: ACTIVITY_REPOSITORY,
      useClass: PrismaActivityRepository,
    },
  ],
  exports: [ActivityService],
})
export class ActivityModule {}
