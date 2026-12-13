import dotenv from 'dotenv';
import { resolve } from 'node:path';
import { defineConfig } from 'prisma/config';

// Prisma commands run with the database package as cwd in this workspace.
// Prefer process-level variables, then package .env, then the monorepo root .env.
dotenv.config({ path: resolve(process.cwd(), '.env'), override: false });
dotenv.config({ path: resolve(process.cwd(), '../../.env'), override: false });

const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://build:build@127.0.0.1:5432/atlasen_build?schema=public';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Client generation does not connect to a database. Runtime API startup still requires a real DATABASE_URL.
  datasource: { url: databaseUrl },
});
