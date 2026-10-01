import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { siteConfig } from '@/config/site';
import './globals.css';
import { DocumentSessionGuard } from '@/components/DocumentSessionGuard';

/**
 * Inter (variable, latin subset) self-hosted from src/styles/fonts — the only
 * typeface in the Stitch design system. next/font preloads it and generates a
 * metric-matched fallback to avoid layout shift.
 */
const inter = localFont({
  src: '../styles/fonts/inter-latin-wght-normal.woff2',
  weight: '100 900',
  style: 'normal',
  display: 'swap',
  variable: '--font-inter',
  adjustFontFallback: 'Arial',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} — ${siteConfig.shortDescription}`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  ...(!siteConfig.allowIndexing ? { robots: { index: false, follow: true } } : {}),
  formatDetection: { telephone: false, email: false, address: false },
  appleWebApp: { title: siteConfig.name, capable: true, statusBarStyle: 'default' },
};

export const viewport: Viewport = {
  themeColor: '#faf8ff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-surface-container-lowest focus:px-4 focus:py-2 focus:text-title-sm focus:text-primary focus:shadow-lg"
        >
          Skip to content
        </a>
        <DocumentSessionGuard />
        {children}
      </body>
    </html>
  );
}
