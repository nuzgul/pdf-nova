'use client';

import { useId, useRef, useState } from 'react';
import { ic_add_circle, ic_cloud_upload, ic_upload_file } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { buttonClasses } from '@/components/ui/Button';
import { siteConfig } from '@/config/site';
import { DriveImportButtons } from '@/features/cloud-drives/DriveImportButtons';
import { usePreHydrationFiles } from '@/hooks/usePreHydrationFiles';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { warmPdfEngines } from '@/lib/pdf/warm';
import { cn } from '@/lib/utils/cn';

/**
 * File picker + drop target. Uses a real <input type="file"> behind a <label>
 * so it works with keyboard, screen readers and mobile file pickers. Configured
 * cloud drives add "Or open from …" buttons (features/cloud-drives).
 */
export function AddFilesZone({
  accept,
  multiple,
  onFiles,
  variant = 'compact',
  label,
  hint,
  inputLabel,
}: {
  accept: string;
  multiple: boolean;
  onFiles: (files: FileList | null) => void;
  /** compact: Stitch "+ Add Files from Computer"; hero: large empty-state drop area. */
  variant?: 'compact' | 'hero';
  label?: string;
  hint?: string;
  /** aria-label of the file input (when the visible label is not the whole story). */
  inputLabel?: string;
}) {
  const t = useI18n().m.workspace.addFiles;
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  usePreHydrationFiles(inputRef, onFiles);
  // A visitor reaching for a file (hover, tap, keyboard focus, a dragged file): start loading the PDF engines now,
  // so they are ready when the file arrives instead of starting then (warm.ts). Only where PDFs are accepted.
  const warm = /pdf/i.test(accept) ? warmPdfEngines : undefined;
  const dropProps = {
    onPointerEnter: warm,
    onPointerDown: warm,
    onFocus: warm,
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
      warm?.();
      setOver(true);
    },
    onDragOver: (e: React.DragEvent) => e.preventDefault(),
    onDragLeave: (e: React.DragEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false);
    },
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setOver(false);
      onFiles(e.dataTransfer.files);
    },
  };
  const input = (
    <input
      ref={inputRef}
      id={id}
      aria-label={inputLabel}
      type="file"
      accept={accept}
      multiple={multiple}
      className="sr-only"
      onChange={(e) => {
        onFiles(e.currentTarget.files);
        e.currentTarget.value = '';
      }}
    />
  );

  if (variant === 'hero') {
    return (
      <div
        {...dropProps}
        className={cn(
          'flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-sm border-2 border-dashed border-outline-variant/60 bg-surface-container-low p-8 text-center transition-colors',
          over && 'border-primary-container bg-primary-fixed/30',
        )}
      >
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-surface-container-lowest text-primary shadow-sm">
          <SvgIcon d={ic_upload_file} size={34} />
        </span>
        <div className="flex flex-col items-center gap-1">
          <label
            htmlFor={id}
            className={buttonClasses({
              size: 'lg',
              className:
                'cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-container',
            })}
          >
            <SvgIcon d={ic_add_circle} size={20} />
            {label ?? (multiple ? t.chooseFiles : t.chooseFile)}
            {input}
          </label>
          <p className="text-body-sm text-on-surface-variant">
            {hint ?? fmt(multiple ? t.dropFilesHint : t.dropFileHint, { max: siteConfig.localMaxFileMb })}
          </p>
        </div>
        <DriveImportButtons accept={accept} multiple={multiple} onFiles={onFiles} />
      </div>
    );
  }

  return (
    <div
      {...dropProps}
      className={cn(
        'group flex flex-col items-center justify-center gap-1.5 rounded-xl bg-surface-container-low p-3 text-center transition-colors hover:bg-surface-container',
        over && 'bg-primary-fixed/40 ring-2 ring-primary-container',
      )}
    >
      <label
        htmlFor={id}
        className="flex cursor-pointer flex-col items-center gap-1.5 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-primary-container"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface-container-lowest text-primary shadow-sm transition-transform group-hover:scale-105">
          <SvgIcon d={ic_cloud_upload} size={22} />
        </span>
        <span className="flex flex-col">
          <span className="text-label-md font-semibold text-on-surface">{label ?? t.addFromComputer}</span>
          <span className="text-body-sm text-on-surface-variant">{hint ?? t.dropDirectlyHint}</span>
        </span>
        {input}
      </label>
      <DriveImportButtons accept={accept} multiple={multiple} onFiles={onFiles} />
    </div>
  );
}
