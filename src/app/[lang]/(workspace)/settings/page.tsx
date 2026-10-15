import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import { getLocale, getWorkspaceMessages, getWorkspaceText } from '@/i18n/server';
import { fmtNodes } from '@/i18n/nodes';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { Icon } from '@/components/icons/Icon';
import type { IconName } from '@/components/icons/paths';
import { BrowserDiagnostics, LocalDataReset, PrivacySettings } from '@/features/settings/SettingsClient';
import { TOOLS } from '@/features/tools/registry';
import type { BackendCapability } from '@/features/tools/types';
import { buildMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils/cn';
import { getCapabilities } from '@/services/capabilities';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { meta } = await getWorkspaceText(locale, 'settings');
  return buildMetadata({
    title: meta.title,
    description: meta.description,
    path: '/settings',
    locale,
    noindex: true,
  });
}

const SERVICE_ICONS: Record<BackendCapability, IconName> = {
  conversion: 'transform',
  ocr: 'document_scanner',
  ai: 'psychology',
  'pdf-security': 'encrypted',
  repair: 'build',
  signing: 'signature',
};

const SECTIONS = [
  { id: 'privacy', icon: 'shield' },
  { id: 'engine', icon: 'memory' },
  { id: 'cloud', icon: 'cloud' },
  { id: 'account', icon: 'account_circle' },
] as const;

const ENGINE = [
  { id: 'pdf', icon: 'layers' },
  { id: 'rendering', icon: 'visibility' },
  { id: 'images', icon: 'image' },
  { id: 'checksums', icon: 'verified_user' },
] as const;

/** Settings — Stitch "Settings & Security Enclave", limited to settings that exist. */
export default async function SettingsPage() {
  const locale = await getLocale();
  const [t, messages] = await Promise.all([
    getWorkspaceText(locale, 'settings'),
    getWorkspaceMessages(locale, ['settings']),
  ]);
  const capabilities = Object.entries(getCapabilities()) as [BackendCapability, boolean][];
  const configured = capabilities.filter(([, on]) => on).length;

  return (
    <WorkspaceMessagesProvider messages={messages}>
      <div className="flex w-full flex-col gap-5 px-4 pt-6 pb-10 sm:px-6">
        <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div className="flex max-w-2xl flex-col gap-1">
            <p className="text-section-header tracking-wider text-primary uppercase">{t.eyebrow}</p>
            <h1 className="text-headline-xl tracking-tight text-on-surface">{t.heading}</h1>
            <p className="text-body-md text-on-surface-variant">{t.intro}</p>
          </div>
          <div className="flex items-center gap-3 self-start rounded-xl bg-surface-container-low px-3 py-2 text-label-sm lg:self-auto">
            <span className="flex items-center gap-1.5 text-on-surface">
              <span className="h-2 w-2 rounded-full bg-tertiary" aria-hidden="true" /> {t.engineStatus}
            </span>
            <span className="h-4 w-px bg-outline-variant" aria-hidden="true" />
            <span className="text-on-surface-variant">
              {fmt(t.cloudStatus, { count: configured, total: capabilities.length })}
            </span>
          </div>
        </section>

        <nav aria-label={t.sectionsLabel} className="-mx-1 flex scrollbar-none gap-1 overflow-x-auto px-1">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-surface-container-low px-3 py-1.5 text-label-md text-on-surface-variant transition-colors hover:bg-primary-container hover:text-on-primary"
            >
              <Icon name={s.icon} size={18} />
              {t.sections[s.id]}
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
                    {t.privacy.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">{t.privacy.intro}</p>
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
                    {t.engine.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">{t.engine.intro}</p>
                </div>
              </header>
              <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {ENGINE.map((e) => (
                  <li key={e.id} className="flex gap-3 rounded-xl bg-surface-container-low p-3">
                    <Icon name={e.icon} size={20} className="mt-0.5 shrink-0 text-primary" />
                    <span className="flex flex-col gap-0.5">
                      <span className="text-label-md font-semibold text-on-surface">
                        {t.engine.items[e.id].title}
                      </span>
                      <span className="text-body-sm text-on-surface-variant">
                        {t.engine.items[e.id].body}
                      </span>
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
                    {t.account.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">{t.account.intro}</p>
                </div>
              </header>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-surface-container-low p-3">
                <span className="flex items-center gap-2 text-label-md text-on-surface">
                  <Icon name="workspace_premium" size={20} className="text-primary" />
                  {fmtNodes(t.account.currentPlan, { plan: <strong>{t.account.free}</strong> })}
                </span>
                <span className="flex items-center gap-2">
                  <Link
                    href="/account"
                    className="rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md font-semibold text-primary shadow-sm hover:bg-surface-container-high"
                  >
                    {t.account.account}
                  </Link>
                  <Link
                    href="/pricing"
                    className="rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md font-semibold text-primary shadow-sm hover:bg-surface-container-high"
                  >
                    {t.account.comparePlans}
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
                    {t.cloud.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">{t.cloud.intro}</p>
                </div>
              </header>
              <ul className="flex flex-col gap-2">
                {capabilities.map(([key, on]) => {
                  const s = t.cloud.services[key];
                  const tools = TOOLS.filter((tool) => tool.backend === key).length;
                  return (
                    <li key={key} className="flex items-center gap-3 rounded-xl bg-surface-container-low p-3">
                      <Icon
                        name={SERVICE_ICONS[key]}
                        size={20}
                        className={on ? 'text-primary' : 'text-outline'}
                      />
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="text-label-md font-semibold text-on-surface">{s.name}</span>
                        <span className="text-label-sm text-on-surface-variant">
                          {s.detail}
                          {tools > 0 && ` • ${plural(locale, t.cloud.tools, tools)}`}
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
                        {on ? t.cloud.active : t.cloud.notSetUp}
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
                    {t.localData.title}
                  </h2>
                  <p className="text-body-sm text-on-surface-variant">{t.localData.intro}</p>
                </div>
              </header>
              <LocalDataReset />
            </section>

            <BrowserDiagnostics />
          </aside>
        </div>
      </div>
    </WorkspaceMessagesProvider>
  );
}
