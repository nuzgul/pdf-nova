import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import { siteConfig } from '@/config/site';
import './globals.css';
import { DocumentSessionGuard } from '@/components/DocumentSessionGuard';

/**
 * Site typefaces (self-hosted from src/styles/fonts/home, latin subset, OFL):
 * Hanken Grotesk for text and Space Grotesk for headings, labels and buttons —
 * the homepage pair, used on every page. next/font preloads them and generates
 * metric-matched fallbacks to avoid layout shift.
 */
const hanken = localFont({
  src: '../styles/fonts/home/hanken-grotesk-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-body',
  adjustFontFallback: 'Arial',
});
const spaceGrotesk = localFont({
  src: '../styles/fonts/home/space-grotesk-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-heading',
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
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf9f6' },
    { media: '(prefers-color-scheme: dark)', color: '#131215' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/** Runs before first paint: the saved theme (ThemeToggle), else the system setting. */
const THEME_SCRIPT = `try{var t=localStorage.getItem('pdfnova-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${hanken.variable} ${spaceGrotesk.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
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
