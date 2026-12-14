import type { Metadata, Viewport } from 'next';
import '@atlasen/design-system/index.css';
import './site.css';
import './products/catalog.css';
import './cookie-consent.css';
import './service-pages.css';
import { CookieConsent } from './cookie-consent';
import { getPublicApiOrigin } from '../lib/public-api';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.STOREFRONT_URL ?? 'http://localhost:3000'),
  title: { default: 'ATLASEN — Form, material, meaning', template: '%s — ATLASEN' },
  description: 'Mimari düşünce, çağdaş form ve zamansız karakterin kesişiminde bağımsız tasarım.',
  applicationName: 'ATLASEN',
  openGraph: { type: 'website', siteName: 'ATLASEN', title: 'ATLASEN — Form, material, meaning', description: 'Independent design from Türkiye.' },
  robots: { index: process.env.ROBOTS_INDEXING_ENABLED === 'true', follow: process.env.ROBOTS_INDEXING_ENABLED === 'true' },
  ...(process.env.GOOGLE_SITE_VERIFICATION?.trim()
    ? { verification: { google: process.env.GOOGLE_SITE_VERIFICATION.trim() } }
    : {}),
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f2efe8' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}<CookieConsent apiBase={getPublicApiOrigin()} /></body></html>;
}
