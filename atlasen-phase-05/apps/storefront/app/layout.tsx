import type { Metadata, Viewport } from 'next';
import '@atlasen/design-system/index.css';
import './site.css';
import './products/catalog.css';
import './cookie-consent.css';
import './service-pages.css';
import { CookieConsent } from './cookie-consent';
import { StorefrontPageview } from '../components/analytics/storefront-pageview';
import { getPublicApiOrigin } from '../lib/public-api';
import { getStorefrontUrl } from '../lib/site-url';

const storefrontUrl = getStorefrontUrl();
const indexingEnabled = process.env.ROBOTS_INDEXING_ENABLED === 'true' && storefrontUrl !== null;

export const metadata: Metadata = {
  ...(storefrontUrl ? { metadataBase: storefrontUrl } : {}),
  title: { default: 'ATLASEN — Form, material, meaning', template: '%s — ATLASEN' },
  description: 'Mimari düşünce, çağdaş form ve zamansız karakterin kesişiminde bağımsız tasarım.',
  applicationName: 'ATLASEN',
  openGraph: { type: 'website', siteName: 'ATLASEN', title: 'ATLASEN — Form, material, meaning', description: 'Independent design from Türkiye.' },
  robots: { index: indexingEnabled, follow: indexingEnabled },
  ...(process.env.GOOGLE_SITE_VERIFICATION?.trim()
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.trim() } }
    : {}),
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f2efe8' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}<StorefrontPageview /><CookieConsent apiBase={getPublicApiOrigin()} /></body></html>;
}
