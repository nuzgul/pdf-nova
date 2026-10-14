import Link from '@/i18n/Link';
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
      className="w-full bg-surface-container-low px-4 py-20 sm:px-6 lg:px-12"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="flex flex-col gap-6 lg:col-span-7">
            <Eyebrow tone="tertiary">
              <Icon name="shield" size={14} /> Privacy by architecture
            </Eyebrow>
            <h2
              id="privacy-heading"
              className="text-headline-xl-mobile tracking-tight text-on-surface sm:text-headline-xl"
            >
              Local-first processing.
              <br />
              <span className="text-primary-container">Your documents stay in your browser.</span>
            </h2>
            <p className="text-body-lg leading-relaxed text-on-surface-variant">
              Many online PDF converters upload every file to their servers. {siteConfig.name} runs its core
              tools directly in your browser, so contracts, medical records and financial statements never
              leave your device. Tools that genuinely need a server — like Office conversion or AI — are
              clearly labelled before you use them.
            </p>
            <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-3">
              {pillars.map((p) => (
                <div key={p.title} className="rounded-xl bg-surface-container-lowest p-4 shadow-sm">
                  <Icon name={p.icon} size={24} className={`mb-2 ${p.tone}`} />
                  <h3 className="text-title-sm text-on-surface">{p.title}</h3>
                  <p className="mt-1 text-body-sm text-on-surface-variant">{p.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl bg-surface-container-lowest p-8 shadow-xl lg:col-span-5">
            <div className="flex items-center justify-between pb-6">
              <h3 className="text-title-sm text-on-surface">Where your file goes</h3>
              <span className="inline-flex items-center gap-1 rounded-full bg-tertiary-fixed/30 px-2 py-0.5 text-xs font-bold text-tertiary">
                <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" /> LOCAL TOOLS
              </span>
            </div>
            <ul className="space-y-4">
              <li className="flex items-center justify-between rounded-xl bg-surface-container-low p-4">
                <div className="flex items-center gap-3">
                  <Icon name="laptop_mac" size={22} className="text-primary" />
                  <div>
                    <div className="text-title-sm text-on-surface">Your device’s memory</div>
                    <div className="text-[11px] text-on-surface-variant">
                      Processed in a browser Web Worker
                    </div>
                  </div>
                </div>
                <Icon name="check_circle" size={20} label="Used" className="text-tertiary" />
              </li>
              <li className="flex items-center justify-between rounded-xl bg-error-container/20 p-4">
                <div className="flex items-center gap-3">
                  <Icon name="cloud_off" size={22} className="text-error" />
                  <div>
                    <div className="text-title-sm text-error">Remote servers</div>
                    <div className="text-[11px] text-on-surface-variant">
                      No document upload for local tools
                    </div>
                  </div>
                </div>
                <span className="rounded bg-surface-container-lowest px-2 py-0.5 text-[11px] font-bold text-error">
                  NOT USED
                </span>
              </li>
              <li className="flex flex-col gap-2 rounded-xl bg-surface-container-high p-4">
                <div className="flex items-center justify-between text-xs font-semibold text-on-surface">
                  <span>Cloud tools (Office, OCR, AI)</span>
                  <span className="text-[10px] text-primary">Labelled • auto-deleted</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-surface-container-lowest">
                  <div className="h-full w-full bg-primary" />
                </div>
              </li>
            </ul>
            <div className="mt-6 flex items-center justify-between pt-6 text-xs text-on-surface-variant">
              <span>How we handle files</span>
              <Link href="/privacy" className="font-semibold text-on-surface hover:text-primary">
                Read the details →
              </Link>
            </div>
          </div>
        </div>

        <ul className="flex flex-wrap items-center justify-around gap-6 rounded-2xl bg-surface-container-lowest p-6 text-on-surface shadow-sm">
          {facts.map((f) => (
            <li key={f.title} className="flex items-center gap-3">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container ${f.tone}`}
              >
                <Icon name={f.icon} size={22} />
              </span>
              <span>
                <span className="block text-title-sm">{f.title}</span>
                <span className="block text-[11px] text-on-surface-variant">{f.body}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
