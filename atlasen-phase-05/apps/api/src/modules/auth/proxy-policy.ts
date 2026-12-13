/**
 * Express trust-proxy policy for deployments behind a known reverse-proxy chain.
 * Zero is the safe default; never trust arbitrary X-Forwarded-* headers.
 */
export function parseTrustedProxyHops(raw: string | undefined): number {
  if (raw === undefined || raw.trim() === '') return 0;
  const normalized = raw.trim();
  if (!/^[0-5]$/.test(normalized)) {
    throw new Error('TRUST_PROXY_HOPS must be a whole number from 0 to 5');
  }
  return Number(normalized);
}
