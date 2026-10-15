import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import { getLocale, getLocalizedTools, getWorkspaceMessages, getWorkspaceText } from '@/i18n/server';
import { fmtNodes } from '@/i18n/nodes';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { Icon } from '@/components/icons/Icon';
import {
  DashboardDropzone,
  RecentToolsCard,
  SessionMemoryCard,
  type RecentToolInfo,
} from '@/features/dashboard/DashboardWidgets';
import { openTargets, toolNames } from '@/features/files/open-targets';
import { SessionFilesTable } from '@/features/files/SessionFilesTable';
import type { BackendCapability } from '@/features/tools/types';
import { isToolAvailable } from '@/lib/seo/indexing';
import { buildMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils/cn';
import { getCapabilities } from '@/services/capabilities';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { meta } = await getWorkspaceText(locale, 'dashboard');
  return buildMetadata({
    title: meta.title,
    description: meta.description,
    path: '/dashboard',
    locale,
    noindex: true,
  });
}

/** Tiles in the "Popular tools" kit, in order; unavailable ones are skipped. */
const KIT = [
  'merge-pdf',
  'compress-pdf',
  'split-pdf',
  'organize-pdf',
  'pdf-to-jpg',
  'image-to-pdf',
  'watermark-pdf',
  'pdf-to-text',
  'crop-pdf',
  'add-page-numbers',
];

const QUICK_ACTIONS = [
  { slug: 'image-to-pdf', icon: 'note_add', tone: 'text-primary', label: 'imagesToPdf' },
  { slug: 'merge-pdf', icon: 'call_merge', tone: 'text-secondary', label: 'combine' },
  { slug: 'compress-pdf', icon: 'compress', tone: 'text-tertiary', label: 'shrink' },
  {
    slug: 'remove-pdf-metadata',
    icon: 'cleaning_services',
    tone: 'text-on-surface-variant',
    label: 'cleanMetadata',
  },
] as const;

const FEATURED_CATEGORIES = ['organize', 'convert', 'edit', 'security'] as const;
const CATEGORY_TONES = ['text-primary', 'text-secondary', 'text-tertiary', 'text-primary-container'];

/** Workspace home — Stitch "Logged-in Home Dashboard" (honest, account-free version). */
export default async function DashboardPage() {
  const locale = await getLocale();
  const [t, tools, messages] = await Promise.all([
    getWorkspaceText(locale, 'dashboard'),
    getLocalizedTools(locale),
    getWorkspaceMessages(locale, ['dashboard', 'files']),
  ]);
  const getTool = tools.get;
  const capabilities = getCapabilities();
  const capabilityList = Object.entries(capabilities) as [BackendCapability, boolean][];
  const configured = capabilityList.filter(([, on]) => on).length;
  const available = tools.list.filter(isToolAvailable);
  const localReady = available.filter((t) => t.processing === 'local').length;
  const targets = openTargets(tools.list);
  const kit = KIT.map(getTool)
    .filter((t) => t && isToolAvailable(t))
    .slice(0, 8);
  const recentInfo: RecentToolInfo[] = available.map((t) => ({
    slug: t.slug,
    name: t.name,
    summary: t.summary,
    icon: <Icon name={t.icon} size={18} />,
  }));

  return (
    <WorkspaceMessagesProvider messages={messages}>
      <div className="flex w-full flex-col gap-6 px-4 pt-6 pb-10 sm:px-6">
        {/* Greeting & engine header */}
        <section className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-1.5 text-section-header tracking-wider text-primary uppercase">
              <span
                className="inline-block h-2 w-2 animate-pulse rounded-full bg-tertiary"
                aria-hidden="true"
              />
              {t.eyebrow}
            </p>
            <h1 className="text-headline-xl tracking-tight text-on-surface">{t.heading}</h1>
            <p className="flex items-center gap-1 text-body-md text-on-surface-variant">
              <Icon name="lock_reset" size={16} className="text-tertiary" />
              <span>
                {fmtNodes(plural(locale, t.toolsReady, localReady), {
                  zero: <strong className="text-title-sm text-on-surface">{t.zeroBytes}</strong>,
                })}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2 self-start md:self-auto">
            <Link
              href="/privacy"
              className="flex items-center gap-1.5 rounded-xl bg-surface-container-high px-3 py-1.5 text-on-surface hover:bg-surface-container-highest"
            >
              <Icon name="verified_user" size={18} className="text-primary" />
              <span className="text-label-md font-semibold">{t.howFilesAreHandled}</span>
            </Link>
            <Link
              href="/settings"
              className="flex items-center gap-1 rounded-xl bg-primary-container px-3 py-1.5 text-label-md text-on-primary shadow-sm transition-all hover:bg-primary"
            >
              <Icon name="tune" size={18} />
              {t.settings}
            </Link>
          </div>
        </section>

        {/* KPI bento */}
        <section aria-label={t.status} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <SessionMemoryCard />
          <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">
                  {t.browserTools}
                </span>
                <span className="mt-1 text-headline-md text-on-surface">
                  {localReady}{' '}
                  <span className="text-body-md font-normal text-on-surface-variant">{t.ready}</span>
                </span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-high text-secondary">
                <Icon name="bolt" size={20} />
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-label-sm text-tertiary">
              <Icon name="devices" size={16} />
              <span className="font-semibold">{t.runOnDevice}</span>
              <span className="text-on-surface-variant">{t.noUpload}</span>
            </p>
          </div>
          <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">
                  {t.cloudServices}
                </span>
                <span className="mt-1 text-headline-md text-on-surface">
                  {configured}{' '}
                  <span className="text-body-md font-normal text-on-surface-variant">
                    {fmt(t.servicesOn, { total: capabilityList.length })}
                  </span>
                </span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tertiary-fixed text-tertiary">
                <Icon name="cloud_sync" size={20} />
              </span>
            </div>
            <ul className="flex flex-wrap items-center gap-1 text-label-sm" aria-label={t.serviceStatus}>
              {capabilityList.map(([key, on]) => (
                <li
                  key={key}
                  className={cn(
                    'rounded px-1.5 py-0.5 font-mono text-[10px]',
                    on
                      ? 'bg-tertiary-fixed text-on-tertiary-fixed-variant'
                      : 'bg-surface-container text-on-surface-variant line-through',
                  )}
                >
                  {t.capabilities[key]}
                  <span className="sr-only"> {on ? t.configured : t.notConfigured}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start justify-between">
              <div className="flex flex-col">
                <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">
                  {t.plan}
                </span>
                <span className="mt-1 text-headline-md text-on-surface">{t.free}</span>
              </div>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-high text-primary-container">
                <Icon name="workspace_premium" size={20} />
              </span>
            </div>
            <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" />
              {t.noAccountNeeded}{' '}
              <Link href="/pricing" className="font-semibold text-primary hover:underline">
                {t.comparePlans}
              </Link>
            </p>
          </div>
        </section>

        {/* Dropzone & recent tools */}
        <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
          <DashboardDropzone targets={targets}>
            <div className="z-10 mt-4 flex flex-wrap items-center gap-1.5 pt-3">
              <span className="me-1 text-label-sm text-on-surface-variant">{t.quickActions}</span>
              {QUICK_ACTIONS.filter((a) => {
                const tool = getTool(a.slug);
                return tool && isToolAvailable(tool);
              }).map((a) => (
                <Link
                  key={a.slug}
                  href={`/${a.slug}`}
                  className="flex items-center gap-1 rounded-lg bg-surface-container px-2 py-1.5 text-label-sm text-on-surface transition-colors hover:bg-surface-container-high"
                >
                  <Icon name={a.icon} size={16} className={a.tone} />
                  {t.actions[a.label]}
                </Link>
              ))}
            </div>
          </DashboardDropzone>
          <RecentToolsCard tools={recentInfo} />
        </section>

        {/* Popular tools kit */}
        <section aria-labelledby="kit-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h2 id="kit-heading" className="text-headline-sm text-on-surface">
                {t.popularTools}
              </h2>
              <span className="hidden text-label-sm text-on-surface-variant sm:inline">{t.allInBrowser}</span>
            </div>
            <Link
              href="/tools"
              className="flex items-center gap-1 text-label-md font-semibold text-primary hover:underline"
            >
              {fmt(t.exploreAll, { count: tools.list.length })}
              <Icon name="chevron_right" size={16} className="rtl:-scale-x-100" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
            {kit.map((tool, i) =>
              tool ? (
                <li key={tool.slug}>
                  <Link
                    href={`/${tool.slug}`}
                    className="group flex h-full flex-col items-center rounded-xl bg-surface-container-lowest p-3 text-center shadow-sm transition-all hover:bg-surface-container-high"
                  >
                    <span
                      className={cn(
                        'mb-1.5 flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-105',
                        i === 0
                          ? 'bg-primary-container text-on-primary shadow-sm'
                          : 'bg-surface-container text-primary',
                      )}
                    >
                      <Icon name={tool.icon} size={24} />
                    </span>
                    <span className="text-title-sm text-on-surface">{tool.name}</span>
                    <span className="text-[10px] text-on-surface-variant">{tool.cta}</span>
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        </section>

        {/* Categories (Stitch quick folders) */}
        <section aria-label={t.categoriesLabel} className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {FEATURED_CATEGORIES.map((id, i) => {
            const category = tools.category(id);
            const inCategory = tools.inCategory(id);
            const ready = inCategory.filter(isToolAvailable).length;
            return (
              <Link
                key={id}
                href={`/tools#${id}`}
                className="group flex items-center gap-3 rounded-xl bg-surface-container-lowest p-3 shadow-sm transition-all hover:bg-surface-container"
              >
                <span
                  className={cn(
                    'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface-container-high transition-colors group-hover:bg-primary group-hover:text-on-primary',
                    CATEGORY_TONES[i],
                  )}
                >
                  <Icon name={category.icon} size={20} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="text-title-sm leading-tight text-on-surface">{category.name}</span>
                  <span className="text-label-sm text-on-surface-variant">
                    {plural(locale, t.categoryTools, inCategory.length, { ready })}
                  </span>
                </span>
              </Link>
            );
          })}
        </section>

        <SessionFilesTable targets={targets} toolNames={toolNames(tools.list)} variant="compact" />
      </div>
    </WorkspaceMessagesProvider>
  );
}
