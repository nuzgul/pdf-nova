import type { Metadata, Viewport } from 'next';
import { ViewTransition } from 'react';
import { adsensePublisherId } from '@/config/ads';
import { getServerEnv } from '@/lib/env';
import localFont from 'next/font/local';
import { notFound } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { isLocale, localeDir, LOCALES } from '@/i18n/config';
import { I18nProvider } from '@/i18n/client';
import { getMessages } from '@/i18n/server';
import '../globals.css';
import { DocumentSessionGuard } from '@/components/DocumentSessionGuard';
import { ScrollMemory } from '@/components/ScrollMemory';
import { InlineScript } from '@/components/InlineScript';
import { PreviewBar } from '@/features/content/PreviewBar';
import { PageViewBeacon } from '@/features/analytics/beacon';
import { ThemeSync } from '@/components/ui/ThemeToggle';

/**
 * Site typefaces (self-hosted from src/styles/fonts/home, latin subset, OFL):
 * Hanken Grotesk for text and Space Grotesk for headings, labels and buttons —
 * the homepage pair, used on every page. next/font preloads them and generates
 * metric-matched fallbacks to avoid layout shift. Arabic text uses the system's Arabic font.
 */
const hanken = localFont({
  src: '../../styles/fonts/home/hanken-grotesk-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-body',
  adjustFontFallback: 'Arial',
});
const spaceGrotesk = localFont({
  src: '../../styles/fonts/home/space-grotesk-latin.woff2',
  weight: '400 700',
  style: 'normal',
  display: 'swap',
  variable: '--font-heading',
  adjustFontFallback: 'Arial',
});

/**
 * One static copy of every page per locale; any other first segment is not a locale → 404 (notFound() below).
 * No `dynamicParams = false`: with it, Next answers 404 for a page whose cache entry was invalidated by
 * revalidatePath (Content & SEO publish) instead of regenerating it.
 */

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { common } = await getMessages(lang);
  const adsense = adsensePublisherId(getServerEnv().ADSENSE_PUBLISHER_ID);
  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: `${siteConfig.name} — ${common.shortDescription}`,
      template: `%s | ${siteConfig.name}`,
    },
    description: common.description,
    applicationName: siteConfig.name,
    ...(!siteConfig.allowIndexing ? { robots: { index: false, follow: true } } : {}),
    formatDetection: { telephone: false, email: false, address: false },
    appleWebApp: { title: siteConfig.name, capable: true, statusBarStyle: 'default' },
    // AdSense site verification (docs/ADVERTISING.md): only when the publisher id is configured.
    ...(adsense ? { other: { 'google-adsense-account': adsense } } : {}),
    // Search Console ownership of https://pdf-nova.com/ (hanoonlabs@gmail.com). Keep it, or the property unverifies.
    verification: { google: 'UUrfUliQ0L9g2zt1XCdq3Ipnb2_lZKG_FP7GZ4wBhLk' },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbf9f6' },
    { media: '(prefers-color-scheme: dark)', color: '#131215' },
  ],
  width: 'device-width',
  initialScale: 1,
};

/**
 * Runs before first paint: the saved theme (ThemeToggle, key THEME_STORAGE_KEY), else the system setting.
 * Until the visitor picks a theme it also follows live system changes (e.g. the OS switching to dark at night).
 * Second part: a workspace rail the visitor expanded this session (SidebarControls, key `pdfnow-sidebar`) is
 * expanded from the first paint (`<html data-sidebar>`, styles/shell.css), not after hydration.
 */
const THEME_SCRIPT = `try{var q=matchMedia('(prefers-color-scheme: dark)'),s=function(){var t=null;try{t=localStorage.getItem('pdfnova-theme')}catch(e){}if(t!=='light'&&t!=='dark')t=q.matches?'dark':'light';document.documentElement.dataset.theme=t};s();q.addEventListener('change',s)}catch(e){}try{if(sessionStorage.getItem('pdfnow-sidebar')==='expanded')document.documentElement.dataset.sidebar='expanded'}catch(e){}`;

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = await getMessages(lang);
  return (
    <html
      lang={lang}
      dir={localeDir(lang)}
      className={`${hanken.variable} ${spaceGrotesk.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={THEME_SCRIPT} />
      </head>
      <body className="min-h-screen antialiased">
        <div className="scroll-progress" aria-hidden="true" />
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-surface-container-lowest focus:px-4 focus:py-2 focus:text-title-sm focus:text-primary focus:shadow-lg"
        >
          {m.common.skipToContent}
        </a>
        {/* English strings ship with the client components; other locales send their client namespace. */}
        <I18nProvider locale={lang} messages={lang === 'en' ? undefined : m.client}>
          <ThemeSync />
          <DocumentSessionGuard />
          <ScrollMemory />
          <PageViewBeacon />
          {/* Route changes crossfade (styles/motion.css); browsers without view transitions just swap. */}
          <ViewTransition default="vt-page">{children}</ViewTransition>
          <PreviewBar />
        </I18nProvider>
      </body>
    </html>
  );
}
