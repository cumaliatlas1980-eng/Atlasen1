function normalizedOrigin(value: string | undefined): string | null {
  if (!value || value.length > 512) return null;
  const candidate = value.includes('://') ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password
      || url.pathname !== '/' || url.search || url.hash) return null;
    if (url.protocol === 'http:' && url.hostname !== 'localhost' && url.hostname !== '127.0.0.1') return null;
    return url.origin;
  } catch {
    return null;
  }
}

export function getTrustedOrigins(env: NodeJS.ProcessEnv = process.env): Set<string> {
  const configured = (env['CORS_ALLOWED_ORIGINS'] ?? 'http://localhost:3000,http://localhost:3001')
    .split(',').map((value) => normalizedOrigin(value.trim())).filter((value): value is string => value !== null);
  const platformOrigins = [
    env['VERCEL_URL'],
    env['VERCEL_BRANCH_URL'],
    env['VERCEL_PROJECT_PRODUCTION_URL'],
    env['STOREFRONT_URL'],
  ].map(normalizedOrigin).filter((value): value is string => value !== null);
  return new Set([...configured, ...platformOrigins]);
}

export function isTrustedOrigin(origin: string | undefined, env: NodeJS.ProcessEnv = process.env): boolean {
  if (!origin) return false;
  return getTrustedOrigins(env).has(origin);
}
