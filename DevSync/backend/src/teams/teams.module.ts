import { Module } from '@nestjs/common';
import { UsersModule } from '../users/users.module';
import { PrismaTeamsRepository } from './repositories/prisma-teams.repository';
import { TEAMS_REPOSITORY } from './repositories/teams.repository.interface';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';

@Module({
  imports: [UsersModule],
  controllers: [TeamsController],
  providers: [
    TeamsService,
    {
      provide: TEAMS_REPOSITORY,
      useClass: PrismaTeamsRepository,
    },
  ],
  exports: [TeamsService, TEAMS_REPOSITORY],
})
export class TeamsModule {}
