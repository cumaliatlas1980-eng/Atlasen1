import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const indexingEnabled = process.env.ROBOTS_INDEXING_ENABLED === 'true';
  const siteUrl = process.env.STOREFRONT_URL ?? 'http://localhost:3000';
  return {
    rules: indexingEnabled
      ? [{ userAgent: '*', allow: '/', disallow: ['/account', '/checkout', '/cart', '/api/'] }]
      : [{ userAgent: '*', disallow: '/' }],
    ...(indexingEnabled ? { sitemap: new URL('/sitemap.xml', siteUrl).toString() } : {}),
  };
}
