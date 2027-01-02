import type { Metadata } from 'next';
import Link from '@/i18n/Link';
import { getLocale, getLocalizedTools, getWorkspaceMessages, getWorkspaceText } from '@/i18n/server';
import { fmtNodes } from '@/i18n/nodes';
import { WorkspaceMessagesProvider } from '@/i18n/workspace';
import { Icon } from '@/components/icons/Icon';
import { AddSessionFilesButton } from '@/features/files/AddSessionFilesButton';
import { CloudDrivesCard } from '@/features/files/CloudDrivesCard';
import { openTargets, toolNames } from '@/features/files/open-targets';
import { SessionFilesTable } from '@/features/files/SessionFilesTable';
import { TabStorageCard } from '@/features/files/TabStorageCard';
import { isToolAvailable } from '@/lib/seo/indexing';
import { buildMetadata } from '@/lib/seo/metadata';
import { getCloudDriveConfig } from '@/services/cloud-drives';

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { meta } = await getWorkspaceText(locale, 'files');
  return buildMetadata({
    title: meta.title,
    description: meta.description,
    path: '/files',
    locale,
    noindex: true,
  });
}

const BATCH = ['merge-pdf', 'image-to-pdf', 'compress-pdf', 'remove-pdf-metadata'];

/**
 * Files — Stitch "Files & Cloud Storage Explorer": the files held in this tab's memory, plus the configured
 * cloud drives (open into the list, save the selection). PDF NOVA's own cloud storage needs a storage backend
 * (docs/BACKEND_REQUIRED.md), so without drives the card shows an honest "not set up".
 */
export default async function FilesPage() {
  const locale = await getLocale();
  const hasDrives = Object.keys(getCloudDriveConfig()).length > 0;
  const [t, tools, messages] = await Promise.all([
    getWorkspaceText(locale, 'files'),
    getLocalizedTools(locale),
    getWorkspaceMessages(locale, hasDrives ? ['files', 'drives'] : ['files']),
  ]);
  const targets = openTargets(tools.list);
  const batch = BATCH.map(tools.get).filter((tool) => tool && isToolAvailable(tool));

  return (
    <WorkspaceMessagesProvider messages={messages}>
      <div className="flex w-full flex-col gap-6 px-4 pt-6 pb-10 sm:px-6">
        <section className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="flex max-w-2xl flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-headline-xl tracking-tight text-on-surface">{t.heading}</h1>
              <span className="flex items-center gap-1 rounded-full bg-tertiary-fixed px-2 py-0.5 text-label-sm font-semibold text-on-tertiary-fixed-variant">
                <span className="h-1.5 w-1.5 rounded-full bg-tertiary" aria-hidden="true" /> {t.localSession}
              </span>
            </div>
            <p className="text-body-md text-on-surface-variant">{t.intro}</p>
          </div>
          <AddSessionFilesButton />
        </section>

        <section aria-label={t.storage} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <TabStorageCard />
          <div className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-secondary">
                <Icon name="download" size={24} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-title-md text-on-surface">{t.device.title}</span>
                <span className="text-label-sm text-on-surface-variant">{t.device.subtitle}</span>
              </div>
              <span className="rounded-full bg-secondary-fixed px-2 py-0.5 text-label-sm text-on-secondary-fixed-variant">
                {t.device.badge}
              </span>
            </div>
            <p className="text-body-sm text-on-surface-variant">{t.device.body}</p>
            <p className="flex items-center gap-1 text-label-sm text-tertiary">
              <Icon name="verified_user" size={16} /> {t.device.checksum}
            </p>
          </div>
          {hasDrives ? (
            <CloudDrivesCard />
          ) : (
            <div className="flex flex-col justify-between gap-4 rounded-2xl bg-surface-container-lowest p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-surface-container-high text-on-surface-variant">
                  <Icon name="cloud_off" size={24} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="text-title-md text-on-surface">{t.cloud.title}</span>
                  <span className="text-label-sm text-on-surface-variant">{t.cloud.subtitle}</span>
                </div>
                <span className="rounded-full bg-surface-container-high px-2 py-0.5 text-label-sm text-on-surface-variant">
                  {t.cloud.badge}
                </span>
              </div>
              <p className="text-body-sm text-on-surface-variant">{t.cloud.body}</p>
              <Link
                href="/pricing"
                className="flex items-center gap-1 text-label-sm font-semibold text-primary hover:underline"
              >
                {t.cloud.plans} <Icon name="arrow_forward" size={14} className="rtl:-scale-x-100" />
              </Link>
            </div>
          )}
          <div className="relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-gradient-to-br from-primary-fixed/60 to-surface-container-lowest p-4 shadow-sm">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-container text-on-primary">
                <Icon name="lock" size={24} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-title-md text-on-surface">{t.local.title}</span>
                <span className="text-label-sm text-primary">{t.local.subtitle}</span>
              </div>
              <span className="rounded-full bg-tertiary px-2 py-0.5 text-label-sm text-on-tertiary">
                {t.local.badge}
              </span>
            </div>
            <p className="text-body-sm text-on-surface-variant">{t.local.body}</p>
            <Link
              href="/privacy"
              className="flex items-center gap-1 text-label-sm font-semibold text-primary hover:underline"
            >
              {t.local.privacy} <Icon name="arrow_forward" size={14} className="rtl:-scale-x-100" />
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
                {fmtNodes(t.batch, {
                  several: <strong className="text-title-sm text-on-surface">{t.batchStrong}</strong>,
                  openIn: <em>{t.openIn}</em>,
                })}
              </p>
            </div>
            <ul className="flex flex-wrap gap-2">
              {batch.map((tool) =>
                tool ? (
                  <li key={tool.slug}>
                    <Link
                      href={`/${tool.slug}`}
                      className="flex items-center gap-1.5 rounded-lg bg-surface-container-lowest px-3 py-1.5 text-label-md text-on-surface shadow-sm hover:bg-surface-container-high"
                    >
                      <Icon name={tool.icon} size={16} className="text-primary" />
                      {tool.name}
                    </Link>
                  </li>
                ) : null,
              )}
            </ul>
          </section>
        )}

        <SessionFilesTable targets={targets} toolNames={toolNames(tools.list)} variant="full" />
      </div>
    </WorkspaceMessagesProvider>
  );
}
