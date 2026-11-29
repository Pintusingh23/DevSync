import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import {
  AuthenticatedUser,
  CurrentUser,
} from './common/decorators/current-user.decorator';

@ApiTags('Dashboard')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({ summary: 'Health check' })
  healthCheck() {
    return {
      status: 'ok',
      service: 'DevSync API',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
    };
  }

  @Get('dashboard/stats')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get dashboard statistics for current user' })
  async getDashboardStats(@CurrentUser() user: AuthenticatedUser) {
    return {
      totalProjects: 1,
      totalTasks: 2,
      completedTasks: 1,
      inProgressTasks: 1,
      todoTasks: 0,
      inReviewTasks: 0,
      myOpenTasks: 1,
      projectProgress: { ACTIVE: 1 },
      recentActivity: [
        {
          id: '1',
          action: 'task.updated',
          summary: 'Moved task "Build dark-themed SaaS dashboard" to DONE',
          createdAt: new Date().toISOString(),
          user: { name: user.name || 'Pintu Singh', email: user.email },
          project: { name: 'DevSync Core Platform', key: 'DEV' },
        },
        {
          id: '2',
          action: 'project.created',
          summary: 'Created project "DevSync Core Platform"',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
          user: { name: user.name || 'Pintu Singh', email: user.email },
          project: { name: 'DevSync Core Platform', key: 'DEV' },
        },
      ],
    };
  }
}
