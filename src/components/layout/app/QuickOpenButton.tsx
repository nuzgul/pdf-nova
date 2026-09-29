'use client';

import { useRef } from 'react';
import { ic_add_circle, ic_close } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import {
  QuickStartDropzone,
  type QuickStartSuggestion,
} from '@/features/tools/components/QuickStartDropzone';
import { cn } from '@/lib/utils/cn';

/** Sidebar "New / Upload" button → dialog with the quick-start dropzone. */
export function QuickOpenButton({
  toolCount,
  suggestions,
  className,
}: {
  toolCount: number;
  suggestions: QuickStartSuggestion[];
  className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-xl bg-primary-container px-3 py-2 text-label-md text-on-primary shadow-sm transition-all hover:bg-secondary-container',
          className,
        )}
      >
        <SvgIcon d={ic_add_circle} size={18} />
        <span>New / Upload</span>
      </button>
      <dialog
        ref={ref}
        aria-label="Open a file"
        className="mx-auto mt-[10vh] w-[min(42rem,calc(100vw-2rem))] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-on-surface/30 open:animate-fade-in"
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
      >
        <div className="relative">
          <button
            type="button"
            aria-label="Close"
            onClick={() => ref.current?.close()}
            className="absolute top-3 right-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl text-on-surface-variant hover:bg-surface-container-high"
          >
            <SvgIcon d={ic_close} size={20} />
          </button>
          <QuickStartDropzone toolCount={toolCount} suggestions={suggestions} />
        </div>
      </dialog>
    </>
  );
}
