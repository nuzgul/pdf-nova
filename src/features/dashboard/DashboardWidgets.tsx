'use client';

import { withDocumentGuard } from '@/lib/files/document-session';

import Link from '@/i18n/Link';
import { useRouter } from 'next/navigation';
import { useI18n, useLocalePath } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/dashboard';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { useId, useRef, useState, type ReactNode } from 'react';
import { ic_arrow_forward, ic_history, ic_memory, ic_settings } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { siteConfig } from '@/config/site';
import { compatibleTargets } from '@/features/files/OpenInMenu';
import { UploadGlyph } from '@/features/tools/components/UploadGlyph';
import type { OpenTarget } from '@/features/files/types';
import { usePreHydrationFiles } from '@/hooks/usePreHydrationFiles';
import { handOffFiles } from '@/lib/files/handoff';
import { recordSessionFiles, SESSION_LIMITS, useSessionFiles } from '@/lib/files/session-files';
import { usePreferences } from '@/lib/preferences/preferences';
import { useRecentTools } from '@/lib/preferences/recent-tools';
import { cn } from '@/lib/utils/cn';
import { formatBytes, isImageFile, isPdfFile, timeAgo } from '@/lib/utils/format';

/** Stitch dashboard drop card: pick files, then choose a tool. Nothing is uploaded. */
export function DashboardDropzone({ targets, children }: { targets: OpenTarget[]; children?: ReactNode }) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('dashboard', en).dropzone;
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const localePath = useLocalePath();
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const options = compatibleTargets(files, targets);

  function accept(list: FileList | null) {
    const picked = Array.from(list ?? []).filter((f) => isPdfFile(f) || isImageFile(f));
    if (!picked.length) {
      setError(t.unsupported);
      return;
    }
    if (picked.some((f) => f.size > siteConfig.localMaxFileMb * 1024 * 1024)) {
      setError(fmt(t.tooLarge, { max: siteConfig.localMaxFileMb }));
      return;
    }
    setError(null);
    setFiles(picked);
    recordSessionFiles(picked, 'opened', 'dashboard');
  }

  usePreHydrationFiles(inputRef, accept);

  function open(slug: string) {
    withDocumentGuard(() => {
      handOffFiles(slug, files);
      router.push(localePath(`/${slug}`));
    });
  }

  return (
    <div className="relative flex flex-col justify-between overflow-hidden rounded-xl bg-surface-container-lowest p-6 shadow-sm transition-shadow hover:shadow-md lg:col-span-7">
      <div className="z-10 flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-lg bg-surface-container px-2 py-1 text-section-header tracking-wider text-primary uppercase">
            {t.engine}
          </span>
          <span className="text-label-sm text-on-surface-variant">
            {fmt(t.accepted, { max: siteConfig.localMaxFileMb })}
          </span>
        </div>
        <div
          onDragEnter={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragOver={(e) => e.preventDefault()}
          onDragLeave={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
          }}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            accept(e.dataTransfer.files);
          }}
          data-drag={dragging}
          data-ready={files.length > 0}
          data-compact
          className={cn(
            'upload-zone mt-3 flex flex-col items-center justify-center rounded-xl bg-surface-container-low px-4 py-8 text-center transition-colors',
            dragging && 'bg-primary-fixed ring-2 ring-primary',
          )}
        >
          <span className="mb-2">
            <UploadGlyph size={76} />
          </span>
          {files.length === 0 ? (
            <>
              <h2 className="text-title-md font-semibold text-on-surface">{t.title}</h2>
              <p className="mt-1 max-w-sm text-body-sm text-on-surface-variant">{t.intro}</p>
            </>
          ) : (
            <>
              <h2 className="max-w-full truncate text-title-md font-semibold text-on-surface">
                {files.length === 1 ? files[0].name : plural(locale, t.selected, files.length)}
              </h2>
              <p className="mt-1 text-body-sm text-on-surface-variant">
                {fmt(t.whatNext, {
                  size: formatBytes(
                    files.reduce((n, f) => n + f.size, 0),
                    locale,
                  ),
                })}
              </p>
              {options.length > 0 ? (
                <ul className="mt-3 flex flex-wrap justify-center gap-2">
                  {options.slice(0, 8).map((t) => (
                    <li key={t.slug}>
                      <button
                        type="button"
                        onClick={() => open(t.slug)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-lowest px-3 py-2 text-label-md font-semibold text-primary shadow-sm transition-colors hover:bg-primary-container hover:text-on-primary"
                      >
                        {t.icon}
                        {t.name}
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-body-sm text-on-surface-variant">{t.mixed}</p>
              )}
            </>
          )}
          <label
            htmlFor={inputId}
            className="mt-4 cursor-pointer rounded-xl bg-surface-container-lowest px-4 py-1.5 text-label-md text-primary shadow-sm transition-colors hover:bg-surface-container-high has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-container"
          >
            {files.length ? t.chooseOther : t.browse}
            <input
              ref={inputRef}
              id={inputId}
              type="file"
              multiple
              accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(e) => {
                accept(e.currentTarget.files);
                e.currentTarget.value = '';
              }}
            />
          </label>
          <p className="mt-2 min-h-5 text-body-sm text-error" aria-live="polite">
            {error}
          </p>
        </div>
      </div>
      {children}
    </div>
  );
}

/** KPI card: files held in this tab's memory. */
export function SessionMemoryCard() {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('dashboard', en).memory;
  const files = useSessionFiles();
  const bytes = files.reduce((n, f) => n + f.file.size, 0);
  const share = Math.min(100, (bytes / SESSION_LIMITS.bytes) * 100);
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl bg-surface-container-lowest p-4 shadow-sm">
      <div className="flex items-start justify-between">
        <div className="flex flex-col">
          <span className="text-label-sm tracking-wide text-on-surface-variant uppercase">{t.title}</span>
          <span className="mt-1 text-headline-md text-on-surface">
            {files.length}{' '}
            <span className="text-body-md font-normal text-on-surface-variant">
              {plural(locale, t.files, files.length)}
            </span>
          </span>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-surface-container-high text-primary">
          <SvgIcon d={ic_memory} size={20} />
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-label-sm text-on-surface-variant">
          <span>{fmt(t.inMemory, { size: formatBytes(bytes, locale) })}</span>
          <span className="font-semibold text-tertiary">{t.notUploaded}</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container">
          <div
            className="h-full rounded-full bg-primary-container"
            style={{ width: `${Math.max(share, 1)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export interface RecentToolInfo {
  slug: string;
  name: string;
  summary: string;
  /** Server-rendered <Icon>. */
  icon: ReactNode;
}

/** Replaces Stitch's "Pro Intelligence Feed": tools opened recently on this device. */
export function RecentToolsCard({ tools }: { tools: RecentToolInfo[] }) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('dashboard', en).recent;
  const recent = useRecentTools();
  const { recentTools: enabled } = usePreferences();
  const bySlug = new Map(tools.map((t) => [t.slug, t]));
  const items = recent.flatMap((r) => {
    const t = bySlug.get(r.slug);
    return t ? [{ ...t, at: r.at }] : [];
  });

  return (
    <div className="flex flex-col gap-3 rounded-xl bg-surface-container-lowest p-6 shadow-sm lg:col-span-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-container text-on-primary">
            <SvgIcon d={ic_history} size={18} />
          </span>
          <h2 className="text-title-sm text-on-surface">{t.title}</h2>
        </div>
        <span className="rounded bg-tertiary-fixed px-1.5 py-0.5 text-label-sm font-semibold text-on-tertiary-fixed-variant">
          {t.onDevice}
        </span>
      </div>
      {items.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-1 rounded-xl bg-surface-container-low p-6 text-center">
          <p className="text-title-sm text-on-surface">{enabled ? t.empty : t.off}</p>
          <p className="text-body-sm text-on-surface-variant">{enabled ? t.emptyHint : t.offHint}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {items.slice(0, 4).map((item) => (
            <li key={item.slug}>
              <Link
                href={`/${item.slug}`}
                className="flex items-center gap-3 rounded-xl bg-surface-container-low p-2.5 transition-colors hover:bg-surface-container"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-container-lowest text-primary">
                  {item.icon}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-label-md font-semibold text-on-surface">{item.name}</span>
                    <span className="shrink-0 text-label-sm text-on-surface-variant">
                      {timeAgo(item.at, locale)}
                    </span>
                  </span>
                  <span className="truncate text-body-sm text-on-surface-variant">{item.summary}</span>
                </span>
                <SvgIcon d={ic_arrow_forward} size={16} className="shrink-0 text-primary rtl:-scale-x-100" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex items-center justify-between pt-1 text-label-sm text-on-surface-variant">
        <span>{plural(locale, t.remembered, items.length)}</span>
        <Link href="/settings#privacy" className="flex items-center gap-1 text-on-surface hover:text-primary">
          {t.manage} <SvgIcon d={ic_settings} size={14} />
        </Link>
      </div>
    </div>
  );
}
