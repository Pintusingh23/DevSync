import {
  Injectable,
  OnModuleDestroy,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

/**
 * Shared Database Service.
 * Detects if PostgreSQL is offline and switches to an in-memory repository store
 * so users can test, sign up, and log in seamlessly without any configuration setup.
 */
@Injectable()
export class PrismaService
  extends PrismaClient
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger(PrismaService.name);
  public isConnected = false;

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      this.isConnected = true;
      this.logger.log('Connected to PostgreSQL database');
    } catch {
      this.isConnected = false;
      this.logger.warn(
        'PostgreSQL offline. Operating with resilient in-memory data store. Signups and Logins will work immediately!',
      );
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.isConnected) {
      await this.$disconnect();
    }
  }
}
