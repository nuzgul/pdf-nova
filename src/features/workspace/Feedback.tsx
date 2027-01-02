'use client';

import Link from '@/i18n/Link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  ic_check_circle,
  ic_close,
  ic_download,
  ic_error,
  ic_folder_open,
  ic_restart_alt,
  ic_verified_user,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { SaveToDrive } from '@/features/cloud-drives/SaveToDrive';
import { useI18n } from '@/i18n/client';
import { splitLocale } from '@/i18n/config';
import { fmt } from '@/i18n/format';
import { recordSessionFiles } from '@/lib/files/session-files';
import { usePreferences } from '@/lib/preferences/preferences';
import { cn } from '@/lib/utils/cn';
import { formatBytes } from '@/lib/utils/format';

/**
 * Takes the user to a status block that just appeared (progress, error, result) when the control they used lost
 * focus: it was disabled for the run, or replaced by this block. On phones the Result panel sits below the
 * settings, so a Run button near the top gave no visible answer; and a replaced button dropped keyboard focus
 * to the page. Scrolls only when the block is off screen (instantly under reduced motion) and moves focus only
 * when focus was lost, so it never takes focus from a field the user is typing in. The element marked
 * `data-reveal-focus` inside the block (or the block itself) receives focus; live announcements are unchanged.
 */
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const active = document.activeElement as HTMLElement | null;
    const lost =
      !active || active === document.body || !active.isConnected || (active as HTMLButtonElement).disabled;
    if (!lost) return;
    const box = el.getBoundingClientRect();
    if (box.top < 64 || box.bottom > window.innerHeight) {
      const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    }
    (el.querySelector<HTMLElement>('[data-reveal-focus]') ?? el).focus({ preventScroll: true });
  }, []);
  return ref;
}

/** A tool's own result block (one that is not a ResultCard) with the same reveal behaviour. */
export function Reveal({ className, children }: { className?: string; children: ReactNode }) {
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className={cn('scroll-mt-20 scroll-mb-4', className)}>
      {children}
    </div>
  );
}

/** Indeterminate progress with a live step message. */
export function ProcessingNotice({
  step,
  onDevice = true,
  progress,
  onCancel,
}: {
  step: string;
  /** false for cloud tools. */
  onDevice?: boolean;
  /** 0–1 for a determinate bar; omit for an indeterminate one. */
  progress?: number;
  /** Shows a Cancel button. */
  onCancel?: () => void;
}) {
  const t = useI18n().m.workspace.processing;
  const ref = useReveal<HTMLDivElement>();
  return (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      tabIndex={-1}
      className="flex scroll-mt-20 scroll-mb-4 flex-col gap-2 rounded-lg bg-surface-container-low p-3"
    >
      <div className="flex items-center justify-between gap-2 text-label-md text-on-surface">
        <span>{step}</span>
        <span className="flex shrink-0 items-center gap-2">
          <span className="text-label-sm text-tertiary">{onDevice ? t.onDevice : t.onServer}</span>
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md px-2 py-0.5 text-label-sm font-semibold text-primary hover:bg-surface-container-high"
            >
              {t.cancel}
            </button>
          )}
        </span>
      </div>
      <div
        className="h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high"
        {...(progress !== undefined
          ? {
              role: 'progressbar',
              'aria-valuemin': 0,
              'aria-valuemax': 100,
              'aria-valuenow': Math.round(progress * 100),
            }
          : {})}
      >
        {progress !== undefined ? (
          <div
            className="h-full rounded-full bg-primary-container transition-[width]"
            style={{ width: `${Math.max(2, Math.min(100, progress * 100))}%` }}
          />
        ) : (
          <div className="h-full w-1/3 animate-[progress_1.2s_ease-in-out_infinite] rounded-full bg-primary-container" />
        )}
      </div>
    </div>
  );
}

export function ErrorNotice({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  const t = useI18n().m.workspace.error;
  const ref = useReveal<HTMLDivElement>();
  return (
    // The alert is the message alone (announced, and matched by tests); the help link sits beside it.
    <div
      ref={ref}
      className="flex scroll-mt-20 scroll-mb-4 items-start gap-2 rounded-lg bg-error-container/60 p-3 text-body-sm text-on-error-container"
    >
      <SvgIcon d={ic_error} size={18} className="mt-0.5" />
      <span className="flex flex-1 flex-wrap items-baseline gap-x-2">
        <span role="alert" tabIndex={-1} data-reveal-focus>
          {message}
        </span>
        <Link
          href="/support"
          className="whitespace-nowrap underline underline-offset-2 opacity-80 hover:opacity-100"
        >
          {t.getHelp}
        </Link>
      </span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label={t.dismiss}
          className="rounded p-0.5 hover:bg-error/10"
        >
          <SvgIcon d={ic_close} size={16} />
        </button>
      )}
    </div>
  );
}

export interface ResultFile {
  name: string;
  blob: Blob;
  /** Secondary detail, e.g. "12 pages". */
  detail?: string;
}

/**
 * One File per result blob, so re-running the recording effect (re-renders, or
 * React's double effects in development) is recognised as the same file
 * instead of listing it twice.
 */
const resultFiles = new WeakMap<Blob, File>();
function asFile(f: ResultFile): File {
  const known = resultFiles.get(f.blob);
  if (known && known.name === f.name) return known;
  const file = new File([f.blob], f.name, { type: f.blob.type });
  resultFiles.set(f.blob, file);
  return file;
}

/**
 * Result card: download button(s), sizes and a SHA-256 checksum computed
 * locally with Web Crypto (Stitch "SHA-256 Checksum" panel — real value).
 */
export function ResultCard({
  title,
  files,
  onDownload,
  onReset,
  checksum,
  originalSize,
  extra,
  checksumNote,
  driveFiles,
  reusable = true,
}: {
  title?: string;
  files: ResultFile[];
  /** Files offered to "Save to drive" when that should be fewer than `files` (e.g. only the ZIP). */
  driveFiles?: ResultFile[];
  onDownload: (file: ResultFile) => void;
  onReset: () => void;
  checksum?: string;
  /** Show size change vs. this many bytes. */
  originalSize?: number;
  extra?: ReactNode;
  /** Line under the checksum; override for cloud tools, where files were uploaded. */
  checksumNote?: string;
  /** False for results no other tool can open (a locked Word or Excel file): not listed for other tools. */
  reusable?: boolean;
}) {
  const { locale, m } = useI18n();
  const t = m.workspace.result;
  const total = files.reduce((n, f) => n + f.blob.size, 0);
  const [copied, setCopied] = useState(false);
  const pathname = usePathname();
  const { sessionFiles } = usePreferences();
  const ref = useReveal<HTMLDivElement>();

  // Keep outputs available to other tools in this tab (memory only; see session-files.ts).
  useEffect(() => {
    if (!reusable) return;
    const tool = splitLocale(pathname).path.replace(/^\//, '');
    recordSessionFiles(files.map(asFile), 'created', tool);
  }, [files, pathname, reusable]);

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <div
      ref={ref}
      className="flex scroll-mt-20 scroll-mb-4 flex-col gap-3 rounded-xl bg-tertiary-fixed/25 p-3"
      aria-live="polite"
    >
      <div tabIndex={-1} data-reveal-focus className="flex items-center gap-1.5 text-title-sm text-tertiary">
        <SvgIcon d={ic_check_circle} size={20} />
        {title ?? t.title}
      </div>
      <ul className="flex flex-col gap-1.5">
        {files.map((f, i) => (
          <li
            key={`${i}-${f.name}`}
            className="flex items-center justify-between gap-2 rounded-lg bg-surface-container-lowest p-2 shadow-sm"
          >
            <span className="min-w-0">
              <span className="block truncate text-label-md font-medium text-on-surface" title={f.name}>
                {f.name}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {formatBytes(f.blob.size, locale)}
                {f.detail ? ` • ${f.detail}` : ''}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onDownload(f)}
              aria-label={fmt(t.downloadFile, { name: f.name })}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-label-sm font-semibold text-on-primary hover:bg-on-primary-fixed-variant"
            >
              <SvgIcon d={ic_download} size={16} /> {t.download}
            </button>
          </li>
        ))}
      </ul>
      <SaveToDrive files={driveFiles ?? files} />
      {originalSize !== undefined && (
        <p className="text-label-sm text-on-surface-variant">
          {formatBytes(originalSize, locale)} →{' '}
          <strong className="text-on-surface">{formatBytes(total, locale)}</strong>
          {total < originalSize && (
            <span className="text-tertiary">
              {' '}
              {fmt(t.smaller, { percent: Math.round((1 - total / originalSize) * 100) })}
            </span>
          )}
        </p>
      )}
      {extra}
      {sessionFiles && reusable && (
        <Link
          href="/files"
          className="flex items-center gap-1.5 text-label-sm font-semibold text-primary hover:underline"
        >
          <SvgIcon d={ic_folder_open} size={16} />
          {files.length > 1 ? t.useFilesElsewhere : t.useFileElsewhere}
        </Link>
      )}
      {checksum && (
        <div className="flex flex-col gap-1 rounded-lg bg-surface-container-low p-1.5">
          <div className="flex items-center justify-between gap-2 text-[0.625rem] text-on-surface-variant">
            <span className="flex items-center gap-1">
              <SvgIcon d={ic_verified_user} size={12} className="text-tertiary" /> {t.checksumLabel}
            </span>
            <button
              type="button"
              className={cn('font-mono hover:text-on-surface', copied && 'text-tertiary')}
              title={t.copyChecksum}
              onClick={() => {
                void navigator.clipboard?.writeText(checksum).then(() => setCopied(true));
              }}
            >
              {copied ? t.copied : `${checksum.slice(0, 8)}…${checksum.slice(-4)}`}
            </button>
          </div>
          <span className="text-[0.625rem] leading-tight text-on-surface-variant">
            {checksumNote ?? t.checksumNote}
          </span>
        </div>
      )}
      <button
        type="button"
        onClick={onReset}
        className="inline-flex items-center justify-center gap-1 rounded-xl py-2 text-label-md font-semibold text-primary hover:bg-surface-container-lowest"
      >
        <SvgIcon d={ic_restart_alt} size={18} /> {t.startOver}
      </button>
    </div>
  );
}
