'use client';
import { useEffect, useRef, useState } from 'react';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { plural } from '@/i18n/intl';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';

/** A bounded thumbnail window: distant page canvases are unmounted, not hidden. */
export function VirtualPages({
  file,
  count,
  page,
  onPage,
  counts,
  fill = false,
}: {
  file: File;
  count: number;
  page: number;
  onPage: (page: number) => void;
  counts: Record<number, number>;
  /** Take the height of the column (the editor), and keep the current page in view. */
  fill?: boolean;
}) {
  const { locale } = useI18n();
  const t = useWorkspaceMessages('editor', en).pages;
  const [top, setTop] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);
  const row = 152;
  const start = Math.max(0, Math.floor(top / row) - 2);
  const end = Math.min(count, start + 10);
  // The page can be changed from outside the list (the editor's page stepper).
  useEffect(() => {
    const el = scroll.current;
    if (!fill || !el) return;
    if (page * row < el.scrollTop || (page + 1) * row > el.scrollTop + el.clientHeight)
      el.scrollTop = page * row;
  }, [fill, page]);
  return (
    <>
      <label className="mb-2 block text-label-sm">
        {t.goTo}
        <input
          aria-label={t.goTo}
          type="number"
          min={1}
          max={count}
          value={page + 1}
          className="mt-1 w-full rounded border border-outline-variant p-1"
          onChange={(e) => {
            const p = Math.min(count - 1, Math.max(0, Number(e.target.value) - 1));
            onPage(p);
            if (scroll.current) scroll.current.scrollTop = p * row;
          }}
        />
      </label>
      <div
        ref={scroll}
        className={fill ? 'min-h-0 flex-1 overflow-y-auto' : 'h-[60vh] overflow-y-auto'}
        onScroll={(e) => setTop(e.currentTarget.scrollTop)}
        data-testid="virtual-pages"
      >
        <div style={{ height: count * row, position: 'relative' }}>
          {Array.from({ length: end - start }, (_, index) => {
            const i = start + index;
            return (
              <button
                key={i}
                type="button"
                onClick={() => onPage(i)}
                aria-label={fmt(t.open, { page: i + 1 })}
                aria-current={i === page ? 'page' : undefined}
                className={`absolute start-0 flex w-full flex-col rounded p-1 text-[0.6875rem] ${i === page ? 'bg-primary-fixed ring-2 ring-primary ring-inset' : 'hover:bg-surface-container-low'}`}
                style={{ top: i * row, height: row - 4 }}
              >
                <div className="h-[120px] w-full overflow-hidden">
                  <PageThumbnail
                    file={file}
                    pageNumber={i + 1}
                    width={80}
                    label={fmt(t.thumbnail, { page: i + 1 })}
                  />
                </div>
                <span>
                  {counts[i]
                    ? fmt(t.shortWithEdits, { page: i + 1, edits: plural(locale, t.edits, counts[i]) })
                    : fmt(t.short, { page: i + 1 })}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
