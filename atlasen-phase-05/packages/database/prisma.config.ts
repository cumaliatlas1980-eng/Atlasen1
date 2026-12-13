import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { defineConfig, env } from 'prisma/config';

// Prisma commands run with the database package as cwd in this workspace.
// Prefer process-level variables, then package .env, then the monorepo root .env.
dotenv.config({ path: resolve(process.cwd(), '.env'), override: false });
dotenv.config({ path: resolve(process.cwd(), '../../.env'), override: false });

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: env('DATABASE_URL') },
});
