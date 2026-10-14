import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { getLocale } from '@/i18n/server';
import { Icon } from '@/components/icons/Icon';
import {
  DashboardDropzone,
  RecentToolsCard,
  SessionMemoryCard,
  type RecentToolInfo,
} from '@/features/dashboard/DashboardWidgets';
import { openTargets, toolNames } from '@/features/files/open-targets';
import { SessionFilesTable } from '@/features/files/SessionFilesTable';
import { getTool, TOOL_CATEGORIES, TOOLS, toolsInCategory } from '@/features/tools/registry';
import type { BackendCapability } from '@/features/tools/types';
import { isToolAvailable } from '@/lib/seo/indexing';
import { buildMetadata } from '@/lib/seo/metadata';
import { cn } from '@/lib/utils/cn';
import { getCapabilities } from '@/services/capabilities';

// ponytail: English text until the dashboard body is translated (phase 2); only the canonical URL is per-locale.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title: 'Dashboard',
    description: 'Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.',
    path: '/dashboard',
    locale,
    noindex: true,
  });
}

const CAPABILITY_LABELS: Record<BackendCapability, string> = {
  conversion: 'Office',
  ocr: 'OCR',
  ai: 'AI',
  'pdf-security': 'Security',
  repair: 'Repair',
  signing: 'Signing',
};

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
  { slug: 'image-to-pdf', icon: 'note_add', tone: 'text-primary', label: 'Images to PDF' },
  { slug: 'merge-pdf', icon: 'call_merge', tone: 'text-secondary', label: 'Combine files' },
  { slug: 'compress-pdf', icon: 'compress', tone: 'text-tertiary', label: 'Shrink a PDF' },
  {
    slug: 'remove-pdf-metadata',
    icon: 'cleaning_services',
    tone: 'text-on-surface-variant',
    label: 'Clean metadata',
  },
] as const;

const FEATURED_CATEGORIES = ['organize', 'convert', 'edit', 'security'] as const;
const CATEGORY_TONES = ['text-primary', 'text-secondary', 'text-tertiary', 'text-primary-container'];

/** Workspace home — Stitch "Logged-in Home Dashboard" (honest, account-free version). */
export default function DashboardPage() {
  const capabilities = getCapabilities();
  const capabilityList = Object.entries(capabilities) as [BackendCapability, boolean][];
  const configured = capabilityList.filter(([, on]) => on).length;
  const available = TOOLS.filter(isToolAvailable);
  const localReady = available.filter((t) => t.processing === 'local').length;
  const targets = openTargets();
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
    <div className="flex w-full flex-col gap-6 px-4 pt-6 pb-10 sm:px-6">
      {/* Greeting & engine header */}
      <section className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
        <div className="flex flex-col gap-1">
          <p className="flex items-center gap-1.5 text-section-header tracking-wider text-primary uppercase">
            <span
              className="inline-block h-2 w-2 animate-pulse rounded-full bg-tertiary"
              aria-hidden="true"
            />
            Workspace • This device
          </p>
          <h1 className="text-headline-xl tracking-tight text-on-surface">Your PDF workspace</h1>
          <p className="flex items-center gap-1 text-body-md text-on-surface-variant">
            <Icon name="lock_reset" size={16} className="text-tertiary" />
            <span>
              {localReady} in-browser tools ready •{' '}
              <strong className="text-title-sm text-on-surface">0 bytes</strong> of your files uploaded by
              them
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto">
          <Link
            href="/privacy"
            className="flex items-center gap-1.5 rounded-xl bg-surface-container-high px-3 py-1.5 text-on-surface hover:bg-surface-container-highest"
          >
            <Icon name="verified_user" size={18} className="text-primary" />
            <span className="text-label-md font-semibold">How files are handled</span>
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-1 rounded-xl bg-primary-container px-3 py-1.5 text-label-md text-on-primary shadow-sm transition-all hover:bg-primary"
          >
            <Icon name="tune" size={18} />
            Settings
          </Link>
        </div>
      </section>

      {/* KPI bento */}
      <section aria-label="Workspace status" className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <SessionMemoryCard />
        <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">
                Browser tools
              </span>
              <span className="mt-1 text-headline-md text-on-surface">
                {localReady} <span className="text-body-md font-normal text-on-surface-variant">ready</span>
              </span>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-high text-secondary">
              <Icon name="bolt" size={20} />
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-label-sm text-tertiary">
            <Icon name="devices" size={16} />
            <span className="font-semibold">Run on this device</span>
            <span className="text-on-surface-variant">• no upload</span>
          </p>
        </div>
        <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">
                Cloud services
              </span>
              <span className="mt-1 text-headline-md text-on-surface">
                {configured}{' '}
                <span className="text-body-md font-normal text-on-surface-variant">
                  of {capabilityList.length} on
                </span>
              </span>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-tertiary-fixed text-tertiary">
              <Icon name="cloud_sync" size={20} />
            </span>
          </div>
          <ul className="flex flex-wrap items-center gap-1 text-label-sm" aria-label="Cloud service status">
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
                {CAPABILITY_LABELS[key]}
                <span className="sr-only">{on ? ' (configured)' : ' (not configured)'}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">Plan</span>
              <span className="mt-1 text-headline-md text-on-surface">Free</span>
            </div>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-high text-primary-container">
              <Icon name="workspace_premium" size={20} />
            </span>
          </div>
          <p className="flex items-center gap-1.5 text-label-sm text-on-surface-variant">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" />
            No account needed •{' '}
            <Link href="/pricing" className="font-semibold text-primary hover:underline">
              Compare plans
            </Link>
          </p>
        </div>
      </section>

      {/* Dropzone & recent tools */}
      <section className="grid grid-cols-1 items-stretch gap-4 lg:grid-cols-12">
        <DashboardDropzone targets={targets}>
          <div className="z-10 mt-4 flex flex-wrap items-center gap-1.5 pt-3">
            <span className="mr-1 text-label-sm text-on-surface-variant">Quick actions:</span>
            {QUICK_ACTIONS.filter((a) => {
              const t = getTool(a.slug);
              return t && isToolAvailable(t);
            }).map((a) => (
              <Link
                key={a.slug}
                href={`/${a.slug}`}
                className="flex items-center gap-1 rounded-lg bg-surface-container px-2 py-1.5 text-label-sm text-on-surface transition-colors hover:bg-surface-container-high"
              >
                <Icon name={a.icon} size={16} className={a.tone} />
                {a.label}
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
              Popular tools
            </h2>
            <span className="hidden text-label-sm text-on-surface-variant sm:inline">
              • All run in your browser
            </span>
          </div>
          <Link
            href="/tools"
            className="flex items-center gap-1 text-label-md font-semibold text-primary hover:underline"
          >
            Explore all {TOOLS.length} tools
            <Icon name="chevron_right" size={16} className="rtl:-scale-x-100" />
          </Link>
        </div>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
          {kit.map((t, i) =>
            t ? (
              <li key={t.slug}>
                <Link
                  href={`/${t.slug}`}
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
                    <Icon name={t.icon} size={24} />
                  </span>
                  <span className="text-title-sm text-on-surface">{t.name}</span>
                  <span className="text-[10px] text-on-surface-variant">{t.cta}</span>
                </Link>
              </li>
            ) : null,
          )}
        </ul>
      </section>

      {/* Categories (Stitch quick folders) */}
      <section aria-label="Tool categories" className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {FEATURED_CATEGORIES.map((id, i) => {
          const category = TOOL_CATEGORIES.find((c) => c.id === id)!;
          const tools = toolsInCategory(id);
          const ready = tools.filter(isToolAvailable).length;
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
                  {tools.length} tools • {ready} ready
                </span>
              </span>
            </Link>
          );
        })}
      </section>

      <SessionFilesTable targets={targets} toolNames={toolNames()} variant="compact" />
    </div>
  );
}
