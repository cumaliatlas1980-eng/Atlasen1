export interface HeaderResponseLike {
  getHeader(name: string): number | string | string[] | undefined;
  setHeader(name: string, value: string): unknown;
}

/** Prevent shared caches and browser history from retaining personalized account data. */
export function preventSensitiveResponseCaching(response: HeaderResponseLike): void {
  response.setHeader('Cache-Control', 'private, no-store, max-age=0');
  response.setHeader('Pragma', 'no-cache');
  response.setHeader('Expires', '0');

  const current = response.getHeader('Vary');
  const rawVary = Array.isArray(current) ? current.join(',') : typeof current === 'string' ? current : '';
  const values = rawVary
    .split(',')
    .map((value) => value.trim())
    .filter(Boolean);
  if (!values.some((value) => value.toLowerCase() === 'cookie')) values.push('Cookie');
  response.setHeader('Vary', [...new Set(values)].join(', '));
}
