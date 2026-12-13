import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { PrismaClient, Prisma } from '../generated/client/client';

export type AtlasenTransactionClient = Prisma.TransactionClient;

/** PostgreSQL-backed Prisma client. The pool is closed during Nest shutdown. */
export class AtlasenDatabase extends PrismaClient {
  private readonly pool: Pool;

  constructor(connectionString: string) {
    const pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
      statement_timeout: 10_000,
      application_name: 'atlasen-api',
    });
    super({ adapter: new PrismaPg(pool) });
    this.pool = pool;
  }

  async close(): Promise<void> {
    await this.$disconnect();
    await this.pool.end();
  }
}
