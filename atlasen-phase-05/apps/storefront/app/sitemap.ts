import type { MetadataRoute } from 'next';
import { getProducts } from '../lib/catalog';
import { getStorefrontUrl } from '../lib/site-url';

export const dynamic = 'force-dynamic';

const PRODUCT_PAGE_SIZE = 48;
const MAX_PRODUCT_PAGES = 20;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (process.env.ROBOTS_INDEXING_ENABLED !== 'true') return [];
  const base = getStorefrontUrl();
  if (!base) return [];

  // Privacy/legal content remains outside the sitemap until the approved notice is published.
  const paths = ['/', '/products', '/about', '/contact', '/fit-guide', '/care', '/shipping', '/returns', '/help'];
  const staticEntries: MetadataRoute.Sitemap = paths.map((path) => ({
    url: new URL(path, base).toString(),
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority: path === '/' ? 1 : 0.6,
  }));

  // Only published products with an active TRY price are returned by the public catalog API.
  // Bound API fan-out so a large catalog cannot exhaust a serverless sitemap invocation.
  const firstPage = await getProducts({ page: 1, pageSize: PRODUCT_PAGE_SIZE, sort: 'newest' });
  if (firstPage.status !== 'ok') return staticEntries;

  const pageCount = Math.min(firstPage.pagination.totalPages, MAX_PRODUCT_PAGES);
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      getProducts({ page: index + 2, pageSize: PRODUCT_PAGE_SIZE, sort: 'newest' })),
  );
  const productPages = [firstPage, ...remainingPages]
    .filter((result) => result.status === 'ok')
    .flatMap((result) => result.products);

  const productEntries: MetadataRoute.Sitemap = productPages.map((product) => ({
    url: new URL(`/products/${encodeURIComponent(product.slug)}`, base).toString(),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [...staticEntries, ...productEntries].slice(0, 50_000);
}
