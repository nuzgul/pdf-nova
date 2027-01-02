'use client';

import { withDocumentGuard } from '@/lib/files/document-session';

import { useRouter } from 'next/navigation';
import { useLocalePath } from '@/i18n/client';
import en from '@/i18n/messages/en/workspaces/files';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { useEffect, useId, useRef, useState } from 'react';
import { ic_expand_more, ic_open_in_new } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { handOffFiles } from '@/lib/files/handoff';
import { cn } from '@/lib/utils/cn';
import { isImageFile, isPdfFile } from '@/lib/utils/format';
import type { OpenTarget } from './types';

/** Tools that can take all of `files` at once. */
export function compatibleTargets(files: File[], targets: OpenTarget[]): OpenTarget[] {
  if (files.length === 0) return [];
  const kind = files.every(isPdfFile) ? 'pdf' : files.every(isImageFile) ? 'image' : null;
  if (!kind) return [];
  return targets.filter((t) => t.input === kind && (files.length === 1 || t.multiple));
}

/**
 * "Open in…" menu: hands the in-memory File objects to the chosen tool and
 * navigates there (client-side, so nothing is uploaded or re-read from disk).
 */
export function OpenInMenu({
  files,
  targets,
  label,
  variant = 'secondary',
  align = 'end',
}: {
  files: File[];
  targets: OpenTarget[];
  label?: string;
  variant?: 'primary' | 'secondary';
  align?: 'start' | 'end';
}) {
  const t = useWorkspaceMessages('files', en);
  const router = useRouter();
  const localePath = useLocalePath();
  const menuId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const options = compatibleTargets(files, targets);
  const disabled = options.length === 0;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  function choose(slug: string) {
    setOpen(false);
    withDocumentGuard(() => {
      handOffFiles(slug, files);
      router.push(localePath(`/${slug}`));
    });
  }

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        title={disabled ? t.noTarget : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-label-md font-semibold whitespace-nowrap transition-colors disabled:opacity-50',
          variant === 'primary'
            ? 'bg-primary text-on-primary hover:bg-on-primary-fixed-variant'
            : 'bg-surface-container-low text-primary hover:bg-surface-container-high',
        )}
      >
        <SvgIcon d={ic_open_in_new} size={16} />
        {label ?? t.openIn}
        <SvgIcon d={ic_expand_more} size={16} />
      </button>
      {open && (
        <ul
          id={menuId}
          className={cn(
            'absolute top-full z-30 mt-1 max-h-80 w-60 overflow-y-auto rounded-xl bg-surface-container-lowest p-1 shadow-xl ring-1 ring-outline-variant/40',
            align === 'end' ? 'end-0' : 'start-0',
          )}
        >
          {options.map((t) => (
            <li key={t.slug}>
              <button
                type="button"
                onClick={() => choose(t.slug)}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-start text-label-md text-on-surface hover:bg-surface-container-low focus-visible:bg-surface-container-low"
              >
                <span className="text-primary">{t.icon}</span>
                {t.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
