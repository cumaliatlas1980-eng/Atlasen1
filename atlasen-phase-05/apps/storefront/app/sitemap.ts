import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.ROBOTS_INDEXING_ENABLED !== 'true') return [];
  const base = new URL(process.env.STOREFRONT_URL ?? 'http://localhost:3000');
  // Privacy/legal content remains noindex until the approved notice is published.
  const paths = ['/', '/products', '/about', '/contact', '/fit-guide', '/care', '/shipping', '/returns', '/help'];
  return paths.map((path) => ({ url: new URL(path, base).toString(), changeFrequency: path === '/' ? 'weekly' : 'monthly', priority: path === '/' ? 1 : 0.6 }));
}
