import dotenv from 'dotenv';
import { resolve } from 'node:path';
import type { NextConfig } from 'next';

// One private local file for all integrations. Deployment environment values win.
dotenv.config({ path: resolve(process.cwd(), '../../SETUP-KIT/private-config/.env'), override: false });
dotenv.config({ path: resolve(process.cwd(), '../../.env'), override: false });

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  async rewrites() {
    // Local development has no Vercel service routing; proxy browser requests
    // through the same origin so consent writes do not depend on CORS.
    if (process.env.NODE_ENV !== 'development') return [];
    const raw = process.env['API_INTERNAL_URL'] ?? process.env['API_URL'] ?? 'http://localhost:4000';
    try {
      const api = new URL(raw);
      if (!['http:', 'https:'].includes(api.protocol) || api.username || api.password || api.search || api.hash) return [];
      if (api.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(api.hostname)) return [];
      return [{ source: '/api/:path*', destination: `${api.origin}/api/:path*` }];
    } catch {
      return [];
    }
  },
};

export default nextConfig;
