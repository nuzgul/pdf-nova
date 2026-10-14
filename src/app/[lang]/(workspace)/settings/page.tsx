import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { getLocale } from '@/i18n/server';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { BrowserDiagnostics, LocalDataReset, PrivacySettings } from '@/features/settings/SettingsClient';
import { TOOLS } from '@/features/tools/registry';
import type { BackendCapability } from '@/features/tools/types';
import { buildMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils/cn';
import { getCapabilities } from '@/services/capabilities';

// ponytail: English text until the settings body is translated (phase 2); only the canonical URL is per-locale.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title: 'Settings',
    description: 'Privacy, processing and cloud service settings for PDF NOVA in this browser.',
    path: '/settings',
    locale,
    noindex: true,
  });
}

const SERVICES: Record<BackendCapability, { name: string; icon: IconName; detail: string }> = {
  conversion: { name: 'Office conversion', icon: 'transform', detail: 'Word, Excel, PowerPoint ↔ PDF' },
  ocr: { name: 'OCR', icon: 'document_scanner', detail: 'Text recognition for scans' },
  ai: { name: 'AI assistant', icon: 'psychology', detail: 'Ask, summarize and translate with citations' },
  'pdf-security': { name: 'Encryption', icon: 'encrypted', detail: 'Protect and unlock PDFs' },
  repair: { name: 'Repair', icon: 'build', detail: 'Rebuild damaged PDFs' },
  signing: { name: 'Digital signatures', icon: 'signature', detail: 'Certificate-based signing' },
};

const SECTIONS = [
  { id: 'privacy', label: 'Privacy & data', icon: 'shield' },
  { id: 'engine', label: 'Processing engine', icon: 'memory' },
  { id: 'cloud', label: 'Cloud services', icon: 'cloud' },
  { id: 'account', label: 'Account', icon: 'account_circle' },
] as const;

const ENGINE: { icon: IconName; title: string; body: string }[] = [
  {
    icon: 'layers',
    title: 'PDF engine',
    body: 'pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.',
  },
  {
    icon: 'visibility',
    title: 'Rendering & text',
    body: 'pdf.js renders previews and extracts text, loaded only when a tool needs it.',
  },
  {
    icon: 'image',
    title: 'Images',
    body: 'Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.',
  },
  {
    icon: 'verified_user',
    title: 'Checksums',
    body: 'Web Crypto computes a SHA-256 checksum for every result, on your device.',
  },
];

/** Settings — Stitch "Settings & Security Enclave", limited to settings that exist. */
export default function SettingsPage() {
  const capabilities = Object.entries(getCapabilities()) as [BackendCapability, boolean][];
  const configured = capabilities.filter(([, on]) => on).length;

  return (
    <div className="flex w-full flex-col gap-5 px-4 pt-6 pb-10 sm:px-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="flex max-w-2xl flex-col gap-1">
          <p className="text-section-header tracking-wider text-primary uppercase">Workspace settings</p>
          <h1 className="text-headline-xl tracking-tight text-on-surface">Settings</h1>
          <p className="text-body-md text-on-surface-variant">
            Control what PDF NOVA remembers in this browser, and see how files are processed.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start rounded-xl bg-surface-container-low px-3 py-2 text-label-sm lg:self-auto">
          <span className="flex items-center gap-1.5 text-on-surface">
            <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" /> Engine: in-browser
          </span>
          <span className="h-4 w-px bg-outline-variant" aria-hidden="true" />
          <span className="text-on-surface-variant">
            Cloud: {configured} of {capabilities.length} services
          </span>
        </div>
      </section>

      <nav aria-label="Settings sections" className="-mx-1 flex scrollbar-none gap-1 overflow-x-auto px-1">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-1.5 text-label-md text-on-surface-variant transition-colors hover:bg-primary-container hover:text-on-primary"
          >
            <Icon name={s.icon} size={18} />
            {s.label}
          </a>
        ))}
      </nav>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        <div className="flex flex-col gap-5 lg:col-span-8">
          <section
            id="privacy"
            aria-labelledby="privacy-h"
            className="scroll-mt-24 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
          >
            <header className="mb-4 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                <Icon name="shield" size={22} />
              </span>
              <div>
                <h2 id="privacy-h" className="text-headline-sm text-on-surface">
                  Privacy &amp; data
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  Stored in this browser only. Nothing here is sent to a server.
                </p>
              </div>
            </header>
            <PrivacySettings />
          </section>

          <section
            id="engine"
            aria-labelledby="engine-h"
            className="scroll-mt-24 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
          >
            <header className="mb-4 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                <Icon name="bolt" size={22} />
              </span>
              <div>
                <h2 id="engine-h" className="text-headline-sm text-on-surface">
                  Processing engine
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  How in-browser tools work. There is nothing to configure — they run on your device
                  automatically.
                </p>
              </div>
            </header>
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {ENGINE.map((e) => (
                <li key={e.title} className="flex gap-3 rounded-xl bg-surface-container-low p-3">
                  <Icon name={e.icon} size={20} className="mt-0.5 shrink-0 text-primary" />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-label-md font-semibold text-on-surface">{e.title}</span>
                    <span className="text-body-sm text-on-surface-variant">{e.body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </section>

          <section
            id="account"
            aria-labelledby="account-h"
            className="scroll-mt-24 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
          >
            <header className="mb-3 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
                <Icon name="account_circle" size={22} />
              </span>
              <div>
                <h2 id="account-h" className="text-headline-sm text-on-surface">
                  Account &amp; billing
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  Sign in, manage your devices or delete your account on the Account page. Every free tool
                  works without signing in.
                </p>
              </div>
            </header>
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-3">
              <span className="flex items-center gap-2 text-label-md text-on-surface">
                <Icon name="workspace_premium" size={20} className="text-primary" />
                Current plan: <strong>Free</strong>
              </span>
              <span className="flex items-center gap-2">
                <Link
                  href="/account"
                  className="rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md font-semibold text-primary shadow-sm hover:bg-surface-container-high"
                >
                  Account
                </Link>
                <Link
                  href="/pricing"
                  className="rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md font-semibold text-primary shadow-sm hover:bg-surface-container-high"
                >
                  Compare plans
                </Link>
              </span>
            </div>
          </section>
        </div>

        <aside className="flex flex-col gap-5 lg:col-span-4">
          <section
            id="cloud"
            aria-labelledby="cloud-h"
            className="scroll-mt-24 rounded-2xl bg-surface-container-lowest p-5 shadow-sm"
          >
            <header className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-primary">
                <Icon name="cloud" size={22} />
              </span>
              <div>
                <h2 id="cloud-h" className="text-headline-sm text-on-surface">
                  Cloud services
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  Set by the site operator, not per user.
                </p>
              </div>
            </header>
            <ul className="flex flex-col gap-2">
              {capabilities.map(([key, on]) => {
                const s = SERVICES[key];
                const tools = TOOLS.filter((t) => t.backend === key).length;
                return (
                  <li key={key} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                    <Icon name={s.icon} size={20} className={on ? 'text-primary' : 'text-outline'} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-label-md font-semibold text-on-surface">{s.name}</span>
                      <span className="text-label-sm text-on-surface-variant">
                        {s.detail}
                        {tools > 0 && ` • ${tools} ${tools === 1 ? 'tool' : 'tools'}`}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded px-1.5 py-0.5 text-label-sm font-semibold',
                        on
                          ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                          : 'bg-surface-container-high text-on-surface-variant',
                      )}
                    >
                      {on ? 'Active' : 'Not set up'}
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section
            aria-labelledby="reset-h"
            className="rounded-2xl bg-surface-container-lowest p-5 shadow-sm ring-1 ring-error/20"
          >
            <header className="mb-3 flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-error-container text-error">
                <Icon name="warning" size={22} />
              </span>
              <div>
                <h2 id="reset-h" className="text-headline-sm text-error">
                  Local data
                </h2>
                <p className="text-body-sm text-on-surface-variant">
                  Clear what this browser holds for PDF NOVA.
                </p>
              </div>
            </header>
            <LocalDataReset />
          </section>

          <BrowserDiagnostics />
        </aside>
      </div>
    </div>
  );
}
