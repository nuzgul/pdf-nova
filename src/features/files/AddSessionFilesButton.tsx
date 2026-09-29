'use client';

import { useId, useState } from 'react';
import { ic_add_circle } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { siteConfig } from '@/config/site';
import { recordSessionFiles } from '@/lib/files/session-files';
import { usePreferences } from '@/lib/preferences/preferences';
import { isImageFile, isPdfFile } from '@/lib/utils/format';

/** Adds local files to this tab's file list (memory only — nothing is uploaded). */
export function AddSessionFilesButton() {
  const inputId = useId();
  const [note, setNote] = useState<string | null>(null);
  const { sessionFiles } = usePreferences();

  return (
    <div className="flex flex-col items-end gap-1">
      <label
        htmlFor={inputId}
        aria-disabled={!sessionFiles}
        className="flex cursor-pointer items-center gap-1.5 rounded-xl bg-primary-container px-4 py-2 text-title-sm text-on-primary shadow-md transition-all hover:bg-secondary-container has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary-container"
      >
        <SvgIcon d={ic_add_circle} size={20} />
        Add files
        <input
          id={inputId}
          type="file"
          multiple
          disabled={!sessionFiles}
          accept="application/pdf,.pdf,image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={(e) => {
            const picked = Array.from(e.currentTarget.files ?? []);
            e.currentTarget.value = '';
            const max = siteConfig.localMaxFileMb * 1024 * 1024;
            const ok = picked.filter((f) => (isPdfFile(f) || isImageFile(f)) && f.size <= max);
            recordSessionFiles(ok, 'opened', 'files');
            setNote(
              ok.length < picked.length
                ? `Skipped ${picked.length - ok.length} file(s): only PDFs and images up to ${siteConfig.localMaxFileMb} MB.`
                : null,
            );
          }}
        />
      </label>
      <p className="text-label-sm text-error" aria-live="polite">
        {note}
      </p>
    </div>
  );
}
