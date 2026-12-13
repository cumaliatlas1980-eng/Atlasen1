import { Controller, Get, ServiceUnavailableException } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AtlasenDatabase } from '@atlasen/database';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly database: AtlasenDatabase) {}

  @Get('live')
  @ApiOperation({ summary: 'Liveness probe; confirms only that the API process responds' })
  getLiveness(): { status: 'ok'; service: string; timestamp: string } {
    return { status: 'ok', service: 'atlasen-api', timestamp: new Date().toISOString() };
  }

  @Get('ready')
  @ApiOperation({ summary: 'Readiness probe; confirms the database can answer a query' })
  async getReadiness(): Promise<{ status: 'ready'; dependencies: { database: 'ok' } }> {
    try {
      await this.database.$queryRaw`SELECT 1`;
      return { status: 'ready', dependencies: { database: 'ok' } };
    } catch {
      throw new ServiceUnavailableException({
        status: 'not-ready',
        dependencies: { database: 'unavailable' },
      });
    }
  }
}
