'use client';

import { useId, useState } from 'react';
import { ic_cloud_upload, ic_upload_file } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils/cn';

/**
 * File picker + drop target. Uses a real <input type="file"> behind a <label>
 * so it works with keyboard, screen readers and mobile file pickers.
 */
export function AddFilesZone({
  accept,
  multiple,
  onFiles,
  variant = 'compact',
  label,
  hint,
}: {
  accept: string;
  multiple: boolean;
  onFiles: (files: FileList | null) => void;
  /** compact: Stitch "+ Add Files from Computer"; hero: large empty-state drop area. */
  variant?: 'compact' | 'hero';
  label?: string;
  hint?: string;
}) {
  const id = useId();
  const [over, setOver] = useState(false);
  const dropProps = {
    onDragEnter: (e: React.DragEvent) => {
      e.preventDefault();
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
      id={id}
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
          'border-outline-variant/60 bg-surface-container-low flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed p-8 text-center transition-colors',
          over && 'border-primary-container bg-primary-fixed/30',
        )}
      >
        <span className="bg-surface-container-lowest text-primary flex h-16 w-16 items-center justify-center rounded-2xl shadow-sm">
          <SvgIcon d={ic_upload_file} size={34} />
        </span>
        <div className="flex flex-col items-center gap-1">
          <label
            htmlFor={id}
            className="bg-primary-container text-title-sm text-on-primary hover:bg-secondary-container has-[:focus-visible]:outline-primary-container inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-3 shadow-md transition-all has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2"
          >
            {label ?? (multiple ? 'Choose files' : 'Choose a file')}
            {input}
          </label>
          <p className="text-body-sm text-on-surface-variant">
            {hint ??
              `or drop ${multiple ? 'files' : 'a file'} here — up to ${siteConfig.localMaxFileMb} MB each`}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      {...dropProps}
      className={cn(
        'group bg-surface-container-low hover:bg-surface-container flex flex-col items-center justify-center gap-1.5 rounded-xl p-3 text-center transition-colors',
        over && 'bg-primary-fixed/40 ring-primary-container ring-2',
      )}
    >
      <label
        htmlFor={id}
        className="has-[:focus-visible]:outline-primary-container flex cursor-pointer flex-col items-center gap-1.5 has-[:focus-visible]:outline-2"
      >
        <span className="bg-surface-container-lowest text-primary flex h-10 w-10 items-center justify-center rounded-full shadow-sm transition-transform group-hover:scale-105">
          <SvgIcon d={ic_cloud_upload} size={22} />
        </span>
        <span className="flex flex-col">
          <span className="text-label-md text-on-surface font-semibold">
            {label ?? '+ Add Files from Computer'}
          </span>
          <span className="text-body-sm text-on-surface-variant">
            {hint ?? 'or drop files directly here'}
          </span>
        </span>
        {input}
      </label>
    </div>
  );
}
