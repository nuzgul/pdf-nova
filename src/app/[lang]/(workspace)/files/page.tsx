import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { getLocale } from '@/i18n/server';
import { Icon } from '@/components/icons/Icon';
import { AddSessionFilesButton } from '@/features/files/AddSessionFilesButton';
import { openTargets, toolNames } from '@/features/files/open-targets';
import { SessionFilesTable } from '@/features/files/SessionFilesTable';
import { TabStorageCard } from '@/features/files/TabStorageCard';
import { getTool } from '@/features/tools/registry';
import { isToolAvailable } from '@/lib/seo/indexing';
import { buildMetadata } from '@/lib/seo/metadata';

// ponytail: English text until the files page body is translated (phase 2); only the canonical URL is per-locale.
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  return buildMetadata({
    title: 'Files',
    description: 'Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.',
    path: '/files',
    locale,
    noindex: true,
  });
}

const BATCH = ['merge-pdf', 'image-to-pdf', 'compress-pdf', 'remove-pdf-metadata'];

/**
 * Files — Stitch "Files & Cloud Storage Explorer". Cloud storage needs accounts
 * and a storage backend (docs/BACKEND_REQUIRED.md), so this shows what exists
 * today: the files held in this tab's memory, and an honest cloud status.
 */
export default function FilesPage() {
  const targets = openTargets();
  const batch = BATCH.map(getTool).filter((t) => t && isToolAvailable(t));

  return (
    <div className="flex w-full flex-col gap-6 px-4 pt-6 pb-10 sm:px-6">
      <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
        <div className="flex max-w-2xl flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-headline-xl tracking-tight text-on-surface">Files</h1>
            <span className="flex items-center gap-1 rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm font-semibold text-on-tertiary-fixed-variant">
              <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" /> Local session
            </span>
          </div>
          <p className="text-body-md text-on-surface-variant">
            Files you open or create in this tab, ready to use in another tool. They stay in your browser’s
            memory — nothing is uploaded, and the list clears when you close the tab.
          </p>
        </div>
        <AddSessionFilesButton />
      </section>

      <section aria-label="Storage" className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <TabStorageCard />
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-secondary">
              <Icon name="download" size={24} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-title-md text-on-surface">Your device</span>
              <span className="text-label-sm text-on-surface-variant">Downloads folder</span>
            </div>
            <span className="rounded-full bg-secondary-fixed px-2 py-0.5 text-label-sm text-on-secondary-fixed-variant">
              Always
            </span>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Results are saved where your browser puts downloads. Keep anything you need before closing the
            tab.
          </p>
          <p className="flex items-center gap-1 text-label-sm text-tertiary">
            <Icon name="verified_user" size={16} /> SHA-256 checksum shown for each result
          </p>
        </div>
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-on-surface-variant">
              <Icon name="cloud_off" size={24} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-title-md text-on-surface">Cloud storage</span>
              <span className="text-label-sm text-on-surface-variant">Saved files &amp; sync</span>
            </div>
            <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
              Not set up
            </span>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Saving files to an account needs a storage service, which isn’t enabled in this deployment.
          </p>
          <Link
            href="/pricing"
            className="flex items-center gap-1 text-label-sm font-semibold text-primary hover:underline"
          >
            See plans <Icon name="arrow_forward" size={14} className="rtl:-scale-x-100" />
          </Link>
        </div>
        <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-fixed/60 to-surface-container-lowest p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary">
              <Icon name="lock" size={24} />
            </span>
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-title-md text-on-surface">In-browser processing</span>
              <span className="text-label-sm text-primary">Local tools only</span>
            </div>
            <span className="rounded-full bg-tertiary px-2 py-0.5 text-label-sm text-on-tertiary">
              On-device
            </span>
          </div>
          <p className="text-body-sm text-on-surface-variant">
            Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so
            before they upload anything.
          </p>
          <Link
            href="/privacy"
            className="flex items-center gap-1 text-label-sm font-semibold text-primary hover:underline"
          >
            Privacy details <Icon name="arrow_forward" size={14} className="rtl:-scale-x-100" />
          </Link>
        </div>
      </section>

      {batch.length > 0 && (
        <section className="flex flex-col items-start justify-between gap-3 rounded-2xl bg-surface-container-low p-3 md:flex-row md:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-fixed text-primary">
              <Icon name="dynamic_feed" size={22} />
            </span>
            <p className="text-body-sm text-on-surface-variant">
              <strong className="text-title-sm text-on-surface">Work with several files</strong> — select them
              below and choose <em>Open in…</em>, or start a tool:
            </p>
          </div>
          <ul className="flex flex-wrap gap-2">
            {batch.map((t) =>
              t ? (
                <li key={t.slug}>
                  <Link
                    href={`/${t.slug}`}
                    className="flex items-center gap-1.5 rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md text-on-surface shadow-sm hover:bg-surface-container-high"
                  >
                    <Icon name={t.icon} size={16} className="text-primary" />
                    {t.name}
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        </section>
      )}

      <SessionFilesTable targets={targets} toolNames={toolNames()} variant="full" />
    </div>
  );
}
