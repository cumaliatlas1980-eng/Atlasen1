import dotenv from 'dotenv';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// Local secrets live in one ignored file. Deployment-provided process env wins.
dotenv.config({ path: resolve(process.cwd(), '../../SETUP-KIT/private-config/.env'), override: false });
dotenv.config({ path: resolve(process.cwd(), '../../.env'), override: false });

const nextConfig: NextConfig = { poweredByHeader: false, reactStrictMode: true };
export default nextConfig;
