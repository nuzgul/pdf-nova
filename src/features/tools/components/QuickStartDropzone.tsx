'use client';

import { withDocumentGuard } from '@/lib/files/document-session';

import Link from '@/i18n/Link';
import { useRouter } from 'next/navigation';
import { useI18n, useLocalePath } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { useId, useRef, useState, type ReactNode } from 'react';
import {
  ic_add_circle,
  ic_arrow_forward,
  ic_bolt,
  ic_close,
  ic_lock,
  ic_upload_file,
  ic_verified,
} from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { buttonClasses } from '@/components/ui/Button';
import { warmPdfEngines } from '@/lib/pdf/warm';
import { siteConfig } from '@/config/site';
import { usePreHydrationFiles } from '@/hooks/usePreHydrationFiles';
import { handOffFiles } from '@/lib/files/handoff';
import { cn } from '@/lib/utils/cn';
import { formatBytes, isImageFile, isPdfFile } from '@/lib/utils/format';

export interface QuickStartSuggestion {
  slug: string;
  name: string;
  /** Server-rendered <Icon>. */
  icon: ReactNode;
  /** "pdf" tools accept PDFs, "image" tools accept images. */
  input: 'pdf' | 'image';
  multiple: boolean;
}

/**
 * Stitch hero drop card (also used by the app shell "New / Upload" dialog). Selecting files never uploads them: we suggest a tool
 * and hand the File objects to it in memory on client-side navigation.
 */
export function QuickStartDropzone({
  toolCount,
  suggestions = [],
  variant = 'default',
  animatedExplore = false,
  trust = true,
}: {
  toolCount: number;
  suggestions?: QuickStartSuggestion[];
  variant?: 'default' | 'architectural';
  /** Homepage: animate the "Explore all tools" button (see `.explore-cta` in globals.css). */
  animatedExplore?: boolean;
  /** The three "in your browser" points under the card. Off on the homepage, whose hero row says the same. */
  trust?: boolean;
}) {
  const { locale, m } = useI18n();
  const t = m.ui.quickStart;
  const inputId = useId();
  const statusId = useId();
  const router = useRouter();
  const localePath = useLocalePath();
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const maxBytes = siteConfig.localMaxFileMb * 1024 * 1024;

  function accept(list: FileList | null) {
    const picked = Array.from(list ?? []);
    if (picked.length === 0) return;
    const supported = picked.filter((f) => isPdfFile(f) || isImageFile(f));
    if (supported.length === 0) {
      setError(t.unsupported);
      return;
    }
    if (supported.some((f) => f.size > maxBytes)) {
      setError(fmt(t.tooLarge, { max: siteConfig.localMaxFileMb }));
      return;
    }
    setError(null);
    setFiles(supported);
  }

  usePreHydrationFiles(inputRef, accept);

  const kind: 'pdf' | 'image' | null =
    files.length === 0 ? null : files.every(isImageFile) ? 'image' : files.every(isPdfFile) ? 'pdf' : null;
  // The sentence around the link comes from one translatable string with a {directory} slot.
  const [before, after = ''] = t.pickFromDirectory.split('{directory}');
  const matching = kind
    ? suggestions.filter((s) => s.input === kind && (files.length === 1 || s.multiple))
    : [];

  function open(slug: string) {
    withDocumentGuard(() => {
      handOffFiles(slug, files);
      router.push(localePath(`/${slug}`));
    });
  }

  return (
    <div
      data-upload-variant={variant}
      className={cn(
        'group relative w-full max-w-2xl rounded-2xl bg-surface-container-lowest p-8 shadow-xl transition-all duration-300 hover:shadow-2xl sm:p-10',
        dragging && 'bg-primary-fixed/20 ring-2 ring-primary-container',
      )}
      // Reaching for a file starts loading the PDF engines, so the suggested tool opens it without waiting (warm.ts).
      onPointerEnter={warmPdfEngines}
      onPointerDown={warmPdfEngines}
      onFocus={warmPdfEngines}
      onDragEnter={(e) => {
        e.preventDefault();
        warmPdfEngines();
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
    >
      <div className="flex flex-col items-center justify-center gap-3">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container-high text-primary shadow-inner transition-transform duration-200 group-hover:scale-105">
          <SvgIcon d={ic_upload_file} size={36} />
        </div>

        {files.length === 0 ? (
          <div className="flex flex-col items-center gap-1">
            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* The input sits inside its label so the label shows the keyboard focus ring. */}
              <label
                htmlFor={inputId}
                className={buttonClasses({
                  size: 'lg',
                  className:
                    'cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-container',
                })}
              >
                <SvgIcon d={ic_add_circle} size={20} />
                {variant === 'architectural' ? t.chooseLocalFile : t.choosePdf}
                <input
                  ref={inputRef}
                  id={inputId}
                  type="file"
                  multiple
                  accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  aria-describedby={statusId}
                  onChange={(e) => {
                    accept(e.currentTarget.files);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
              <Link
                href="/tools"
                className={buttonClasses({
                  variant: 'tonal',
                  size: 'lg',
                  className: animatedExplore ? 'explore-cta' : undefined,
                })}
              >
                {fmt(t.exploreAll, { count: toolCount })}{' '}
                <span className="explore-cta-arrow inline-flex">
                  <SvgIcon d={ic_arrow_forward} size={18} className="rtl:-scale-x-100" />
                </span>
              </Link>
            </div>
            <p id={statusId} className="mt-2 text-body-sm text-on-surface-variant" aria-live="polite">
              {error ?? fmt(t.dropHint, { max: siteConfig.localMaxFileMb })}
            </p>
          </div>
        ) : (
          <div className="flex w-full flex-col items-center gap-3" aria-live="polite">
            <div className="flex max-w-full items-center gap-2 rounded-xl bg-surface-container-low px-3 py-2 text-start">
              <span className="truncate text-title-sm text-on-surface">
                {files.length === 1 ? files[0].name : fmt(t.filesSelected, { count: files.length })}
              </span>
              <span className="shrink-0 text-body-sm text-on-surface-variant">
                {formatBytes(
                  files.reduce((n, f) => n + f.size, 0),
                  locale,
                )}
              </span>
              <button
                type="button"
                onClick={() => setFiles([])}
                aria-label={t.clearSelection}
                className="ms-1 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container-high"
              >
                <SvgIcon d={ic_close} size={16} />
              </button>
            </div>
            {matching.length > 0 ? (
              <>
                <p className="text-body-sm text-on-surface-variant">{t.whatToDo}</p>
                <ul className="flex flex-wrap justify-center gap-2">
                  {matching.map((s) => (
                    <li key={s.slug}>
                      <button
                        type="button"
                        onClick={() => open(s.slug)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-surface-container-low px-4 py-2 text-label-md font-semibold text-primary transition-colors hover:bg-primary-container hover:text-on-primary"
                      >
                        {s.icon}
                        {s.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="text-body-sm text-on-surface-variant">
                {before}
                <Link href="/tools" className="font-semibold text-primary underline-offset-2 hover:underline">
                  {t.toolsDirectory}
                </Link>
                {after}
              </p>
            )}
          </div>
        )}

        {trust && (
          <ul className="mt-2 flex w-full flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-4 text-on-surface-variant">
            <li className="flex items-center gap-1 text-label-sm">
              <SvgIcon d={ic_bolt} size={16} className="text-tertiary" /> {t.instantInBrowser}
            </li>
            <li aria-hidden="true" className="h-1 w-1 rounded-full bg-outline-variant" />
            <li className="flex items-center gap-1 text-label-sm">
              <SvgIcon d={ic_lock} size={16} className="text-primary" /> {t.staysOnDevice}
            </li>
            <li aria-hidden="true" className="h-1 w-1 rounded-full bg-outline-variant" />
            <li className="flex items-center gap-1 text-label-sm">
              <SvgIcon d={ic_verified} size={16} className="text-secondary" /> {t.multiFile}
            </li>
          </ul>
        )}
      </div>
    </div>
  );
}
