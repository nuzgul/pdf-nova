'use client';

import { useRouter } from 'next/navigation';
import { ic_open_in_new, ic_send } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { buttonClasses } from '@/components/ui/Button';
import { useLocalePath } from '@/i18n/client';
import { plural } from '@/i18n/intl';
import type scanEn from '@/i18n/messages/en/workspaces/scan';
import { withDocumentGuard } from '@/lib/files/document-session';
import { handOffFiles } from '@/lib/files/handoff';
import type { ExportResult } from './export';

type Strings = typeof scanEn;

const NEXT_TOOLS = [
  { slug: 'edit-pdf', label: 'edit' },
  { slug: 'merge-pdf', label: 'merge' },
  { slug: 'compress-pdf', label: 'compress' },
] as const;

/** Honest notes about the export, plus Share and the hand-off of the PDF to another tool. */
export function ResultExtras({
  t,
  locale,
  file,
  result,
  skipped,
}: {
  t: Strings;
  locale: string;
  file: File;
  result: ExportResult;
  skipped: number;
}) {
  const router = useRouter();
  const localePath = useLocalePath();
  const notes = [
    result.reduced > 0 && plural(locale, t.result.reduced, result.reduced),
    result.ocr === 'failed' && t.result.ocrFailed,
    result.ocr === 'none' && t.result.ocrNone,
    result.ocr === 'done' && plural(locale, t.result.ocrDone, result.pagesWithText),
    skipped > 0 && plural(locale, t.result.skipped, skipped),
  ].filter(Boolean) as string[];
  const canShare = typeof navigator !== 'undefined' && !!navigator.canShare?.({ files: [file] });

  return (
    <div className="flex flex-col gap-2">
      {notes.map((note) => (
        <p key={note} className="text-body-sm text-on-surface-variant">
          {note}
        </p>
      ))}
      {canShare && (
        <button
          type="button"
          onClick={() => void navigator.share({ files: [file] }).catch(() => undefined)}
          className={buttonClasses({ variant: 'tonal', size: 'sm', className: 'self-start' })}
        >
          <SvgIcon d={ic_send} size={16} />
          {t.result.share}
        </button>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-label-sm text-on-surface-variant">{t.result.continueWith}</span>
        {NEXT_TOOLS.map(({ slug, label }) => (
          <button
            key={slug}
            type="button"
            onClick={() =>
              withDocumentGuard(() => {
                handOffFiles(slug, [file]);
                router.push(localePath(`/${slug}`));
              })
            }
            className={buttonClasses({ variant: 'tonal', size: 'sm' })}
          >
            <SvgIcon d={ic_open_in_new} size={16} />
            {t.result[label]}
          </button>
        ))}
      </div>
    </div>
  );
}
