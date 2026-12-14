import type { MetadataRoute } from 'next';
import { getStorefrontUrl } from '../lib/site-url';

export default function robots(): MetadataRoute.Robots {
  const indexingEnabled = process.env.ROBOTS_INDEXING_ENABLED === 'true';
  const storefrontUrl = getStorefrontUrl();
  const canIndex = indexingEnabled && storefrontUrl !== null;

  return {
    rules: canIndex
      ? [{ userAgent: '*', allow: '/', disallow: ['/account', '/checkout', '/cart', '/api/'] }]
      : [{ userAgent: '*', disallow: '/' }],
    ...(canIndex ? { sitemap: new URL('/sitemap.xml', storefrontUrl).toString() } : {}),
  };
}
