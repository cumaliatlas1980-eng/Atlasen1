import type { Metadata } from 'next';
import '@atlasen/design-system/index.css';
import './admin.css';
export const metadata: Metadata = { title: 'ATLASEN Operations', robots: { index: false, follow: false } };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="tr"><body>{children}</body></html>; }
