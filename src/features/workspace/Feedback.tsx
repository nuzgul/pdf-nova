'use client';

import { useEffect, useState, type ReactNode } from 'react';
import {
  ic_check_circle,
  ic_close,
  ic_download,
  ic_error,
  ic_restart_alt,
  ic_verified_user,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';
import { formatBytes } from '@/lib/utils/format';

/** Indeterminate progress with a live step message. */
export function ProcessingNotice({ step }: { step: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-surface-container-low flex flex-col gap-2 rounded-lg p-3"
    >
      <div className="text-label-md text-on-surface flex items-center justify-between">
        <span>{step}</span>
        <span className="text-label-sm text-tertiary">On this device</span>
      </div>
      <div className="bg-surface-container-high h-1.5 w-full overflow-hidden rounded-full">
        <div className="bg-primary-container h-full w-1/3 animate-[progress_1.2s_ease-in-out_infinite] rounded-full" />
      </div>
    </div>
  );
}

export function ErrorNotice({ message, onDismiss }: { message: string; onDismiss?: () => void }) {
  return (
    <div
      role="alert"
      className="bg-error-container/60 text-body-sm text-on-error-container flex items-start gap-2 rounded-lg p-3"
    >
      <SvgIcon d={ic_error} size={18} className="mt-0.5" />
      <span className="flex-1">{message}</span>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss"
          className="hover:bg-error/10 rounded p-0.5"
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
 * Result card: download button(s), sizes and a SHA-256 checksum computed
 * locally with Web Crypto (Stitch "SHA-256 Checksum" panel — real value).
 */
export function ResultCard({
  title = 'Your file is ready',
  files,
  onDownload,
  onReset,
  checksum,
  originalSize,
  extra,
}: {
  title?: string;
  files: ResultFile[];
  onDownload: (file: ResultFile) => void;
  onReset: () => void;
  checksum?: string;
  /** Show size change vs. this many bytes. */
  originalSize?: number;
  extra?: ReactNode;
}) {
  const total = files.reduce((n, f) => n + f.blob.size, 0);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <div className="bg-tertiary-fixed/25 flex flex-col gap-3 rounded-xl p-3" aria-live="polite">
      <div className="text-title-sm text-tertiary flex items-center gap-1.5">
        <SvgIcon d={ic_check_circle} size={20} />
        {title}
      </div>
      <ul className="flex flex-col gap-1.5">
        {files.map((f) => (
          <li
            key={f.name}
            className="bg-surface-container-lowest flex items-center justify-between gap-2 rounded-lg p-2 shadow-sm"
          >
            <span className="min-w-0">
              <span className="text-label-md text-on-surface block truncate font-medium" title={f.name}>
                {f.name}
              </span>
              <span className="text-label-sm text-on-surface-variant">
                {formatBytes(f.blob.size)}
                {f.detail ? ` • ${f.detail}` : ''}
              </span>
            </span>
            <button
              type="button"
              onClick={() => onDownload(f)}
              aria-label={`Download ${f.name}`}
              className="bg-primary text-label-sm text-on-primary hover:bg-on-primary-fixed-variant inline-flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1.5 font-semibold"
            >
              <SvgIcon d={ic_download} size={16} /> Download
            </button>
          </li>
        ))}
      </ul>
      {originalSize !== undefined && (
        <p className="text-label-sm text-on-surface-variant">
          {formatBytes(originalSize)} → <strong className="text-on-surface">{formatBytes(total)}</strong>
          {total < originalSize && (
            <span className="text-tertiary"> ({Math.round((1 - total / originalSize) * 100)}% smaller)</span>
          )}
        </p>
      )}
      {extra}
      {checksum && (
        <div className="bg-surface-container-low flex flex-col gap-1 rounded-lg p-1.5">
          <div className="text-on-surface-variant flex items-center justify-between gap-2 text-[10px]">
            <span className="flex items-center gap-1">
              <SvgIcon d={ic_verified_user} size={12} className="text-tertiary" /> SHA-256 checksum
            </span>
            <button
              type="button"
              className={cn('hover:text-on-surface font-mono', copied && 'text-tertiary')}
              title="Copy full checksum"
              onClick={() => {
                void navigator.clipboard?.writeText(checksum).then(() => setCopied(true));
              }}
            >
              {copied ? 'Copied' : `${checksum.slice(0, 8)}…${checksum.slice(-4)}`}
            </button>
          </div>
          <span className="text-on-surface-variant text-[10px] leading-tight">
            Created on this device. Your files were not uploaded.
          </span>
        </div>
      )}
      <button
        type="button"
        onClick={onReset}
        className="text-label-md text-primary hover:bg-surface-container-lowest inline-flex items-center justify-center gap-1 rounded-xl py-2 font-semibold"
      >
        <SvgIcon d={ic_restart_alt} size={18} /> Start over
      </button>
    </div>
  );
}
