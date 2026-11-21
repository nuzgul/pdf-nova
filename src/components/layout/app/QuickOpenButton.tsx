'use client';

import { useRef } from 'react';
import { ic_add, ic_add_circle, ic_close } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useDialogHistory } from '@/hooks/useDialogHistory';
import { useI18n } from '@/i18n/client';
import {
  QuickStartDropzone,
  type QuickStartSuggestion,
} from '@/features/tools/components/QuickStartDropzone';
import { cn } from '@/lib/utils/cn';

/** Sidebar "New / Upload" button → dialog with the quick-start dropzone. */
export function QuickOpenButton({
  toolCount,
  suggestions,
  rail = false,
  className,
}: {
  toolCount: number;
  suggestions: QuickStartSuggestion[];
  /** Round icon button for the workspace rail (the name stays for screen readers and the rail's tooltip). */
  rail?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const t = useI18n().m.ui.quickOpen;
  // Back closes the dialog; picking a tool (a route change) closes it too.
  const { open } = useDialogHistory(ref);
  return (
    <>
      <button
        type="button"
        onClick={open}
        data-rail-tip={rail ? t.newUpload : undefined}
        className={cn(
          rail
            ? 'rail-link rail-cta'
            : 'flex w-full items-center justify-center gap-2 rounded-xl bg-primary-container px-3 py-2 text-label-md text-on-primary shadow-sm transition-all hover:bg-primary',
          className,
        )}
      >
        {rail ? (
          <span className="rail-icon">
            <SvgIcon d={ic_add} size={22} />
          </span>
        ) : (
          <SvgIcon d={ic_add_circle} size={18} />
        )}
        <span className={rail ? 'rail-label' : undefined}>{t.newUpload}</span>
      </button>
      <dialog
        ref={ref}
        aria-label={t.dialogLabel}
        className="mx-auto mt-[10vh] w-[min(42rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-on-surface/30 open:animate-fade-in"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="relative">
          <button
            type="button"
            aria-label={t.close}
            onClick={() => ref.current?.close()}
            className="absolute end-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_close} size={20} />
          </button>
          <QuickStartDropzone toolCount={toolCount} suggestions={suggestions} />
        </div>
      </dialog>
    </>
  );
}
