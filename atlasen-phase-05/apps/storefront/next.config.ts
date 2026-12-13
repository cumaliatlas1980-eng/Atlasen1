import dotenv from 'dotenv';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// Workspace apps load the repository-root .env in local development.
// Process-level and deployment-provided variables always take precedence.
dotenv.config({ path: resolve(process.cwd(), '../../.env'), override: false });

const nextConfig: NextConfig = { poweredByHeader: false, reactStrictMode: true };
export default nextConfig;
