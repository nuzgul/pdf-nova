import Link from 'next/link';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { Eyebrow } from '@/components/ui/Badge';
import { siteConfig } from '@/config/site';

const pillars: { icon: IconName; tone: string; title: string; body: string }[] = [
  {
    icon: 'memory',
    tone: 'text-primary',
    title: 'In-browser engine',
    body: 'Merging, splitting, compressing and converting to images run in Web Workers on your own device.',
  },
  {
    icon: 'vpn_key',
    tone: 'text-tertiary',
    title: 'Nothing to delete',
    body: 'Local tools keep files in memory only. Close the tab and they are gone — nothing was ever stored.',
  },
  {
    icon: 'cloud_off',
    tone: 'text-secondary',
    title: 'Verify it yourself',
    body: 'Open your browser’s network panel while using a local tool: no document data is sent.',
  },
];

const facts: { icon: IconName; tone: string; title: string; body: string }[] = [
  {
    icon: 'verified_user',
    tone: 'text-primary',
    title: 'Local-first',
    body: 'Core tools never upload files',
  },
  {
    icon: 'health_and_safety',
    tone: 'text-tertiary',
    title: 'HTTPS only',
    body: 'Encrypted connections everywhere',
  },
  { icon: 'policy', tone: 'text-primary', title: 'No sign-up', body: 'Use tools without an account' },
  { icon: 'auto_stories', tone: 'text-secondary', title: 'Standard PDFs', body: 'Output follows ISO 32000' },
];

/** Stitch "ENTERPRISE & SECURITY TRUST SECTION", with claims limited to what is true today. */
export function PrivacySection() {
  return (
    <section
      aria-labelledby="privacy-heading"
      className="bg-surface-container-low w-full px-4 py-20 sm:px-6 lg:px-12"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <Eyebrow tone="tertiary">
              <Icon name="shield" size={14} /> Privacy by architecture
            </Eyebrow>
            <h2
              id="privacy-heading"
              className="text-headline-xl-mobile text-on-surface sm:text-headline-xl tracking-tight"
            >
              Local-first processing.
              <br />
              <span className="text-primary-container">Your documents stay in your browser.</span>
            </h2>
            <p className="text-body-lg text-on-surface-variant leading-relaxed">
              Many online PDF converters upload every file to their servers. {siteConfig.name} runs its core
              tools directly in your browser, so contracts, medical records and financial statements never
              leave your device. Tools that genuinely need a server — like Office conversion or AI — are
              clearly labelled before you use them.
            </p>
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              {pillars.map((p) => (
                <div key={p.title} className="bg-surface-container-lowest rounded-xl p-4 shadow-sm">
                  <Icon name={p.icon} size={24} className={`mb-2 ${p.tone}`} />
                  <h3 className="text-title-sm text-on-surface">{p.title}</h3>
                  <p className="text-body-sm text-on-surface-variant mt-1">{p.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-surface-container-lowest relative flex flex-col justify-between overflow-hidden rounded-2xl p-8 shadow-xl lg:col-span-5">
            <div className="flex items-center justify-between pb-6">
              <h3 className="text-title-sm text-on-surface">Where your file goes</h3>
              <span className="bg-tertiary-fixed/30 text-tertiary inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold">
                <span className="bg-tertiary h-1.5 w-1.5 rounded-full" aria-hidden="true" /> LOCAL TOOLS
              </span>
            </div>
            <ul className="space-y-4">
              <li className="bg-surface-container-low flex items-center justify-between rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <Icon name="laptop_mac" size={22} className="text-primary" />
                  <div>
                    <div className="text-title-sm text-on-surface">Your device’s memory</div>
                    <div className="text-on-surface-variant text-[11px]">
                      Processed in a browser Web Worker
                    </div>
                  </div>
                </div>
                <Icon name="check_circle" size={20} label="Used" className="text-tertiary" />
              </li>
              <li className="bg-error-container/20 flex items-center justify-between rounded-xl p-4">
                <div className="flex items-center gap-3">
                  <Icon name="cloud_off" size={22} className="text-error" />
                  <div>
                    <div className="text-title-sm text-error">Remote servers</div>
                    <div className="text-on-surface-variant text-[11px]">
                      No document upload for local tools
                    </div>
                  </div>
                </div>
                <span className="bg-surface-container-lowest text-error rounded px-2 py-0.5 text-[11px] font-bold">
                  NOT USED
                </span>
              </li>
              <li className="bg-surface-container-high flex flex-col gap-2 rounded-xl p-4">
                <div className="text-on-surface flex items-center justify-between text-xs font-semibold">
                  <span>Cloud tools (Office, OCR, AI)</span>
                  <span className="text-primary text-[10px]">Labelled • auto-deleted</span>
                </div>
                <div className="bg-surface-container-lowest h-2 w-full overflow-hidden rounded-full">
                  <div className="bg-primary h-full w-full" />
                </div>
              </li>
            </ul>
            <div className="text-on-surface-variant mt-6 flex items-center justify-between pt-6 text-xs">
              <span>How we handle files</span>
              <Link href="/privacy" className="text-on-surface hover:text-primary font-semibold">
                Read the details →
              </Link>
            </div>
          </div>
        </div>

        <ul className="bg-surface-container-lowest text-on-surface flex flex-wrap items-center justify-around gap-6 rounded-2xl p-6 shadow-sm">
          {facts.map((f) => (
            <li key={f.title} className="flex items-center gap-3">
              <span
                className={`bg-surface-container flex h-10 w-10 items-center justify-center rounded-xl ${f.tone}`}
              >
                <Icon name={f.icon} size={22} />
              </span>
              <span>
                <span className="text-title-sm block">{f.title}</span>
                <span className="text-on-surface-variant block text-[11px]">{f.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
