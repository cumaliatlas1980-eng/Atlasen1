import type { Metadata, Viewport } from 'next';
import '@atlasen/design-system/index.css';
import './site.css';
import './fashion-store.css';
import './fashion-store.css';
import './products/catalog.css';
import './cookie-consent.css';
import './service-pages.css';
import { CookieConsent } from './cookie-consent';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.STOREFRONT_URL ?? 'http://localhost:3000'),
  title: { default: 'ATLASEN — Form Follows Attitude', template: '%s — ATLASEN' },
  description: 'ATLASEN; çağdaş klasik, rafine lüks sokak giyimi ve mimari tasarımın kesişiminde özgün bir fashion house.',
  applicationName: 'ATLASEN',
  openGraph: { type: 'website', siteName: 'ATLASEN', title: 'ATLASEN — Form, material, meaning', description: 'Independent design from Türkiye.' },
  robots: { index: process.env.ROBOTS_INDEXING_ENABLED === 'true', follow: process.env.ROBOTS_INDEXING_ENABLED === 'true' },
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#f2efe8' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="tr"><body>{children}<CookieConsent /></body></html>;
}
