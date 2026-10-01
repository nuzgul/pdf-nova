'use client';
import { useRef, useState } from 'react';
import { PageThumbnail } from '@/features/workspace/PageThumbnail';

/** A bounded thumbnail window: distant page canvases are unmounted, not hidden. */
export function VirtualPages({
  file,
  count,
  page,
  onPage,
  counts,
}: {
  file: File;
  count: number;
  page: number;
  onPage: (page: number) => void;
  counts: Record<number, number>;
}) {
  const [top, setTop] = useState(0);
  const scroll = useRef<HTMLDivElement>(null);
  const row = 152;
  const start = Math.max(0, Math.floor(top / row) - 2);
  const end = Math.min(count, start + 10);
  return (
    <>
      <label className="mb-2 block text-label-sm">
        Go to page
        <input
          aria-label="Go to page"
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
        className="h-[60vh] overflow-y-auto"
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
                aria-label={`Open page ${i + 1}`}
                aria-current={i === page ? 'page' : undefined}
                className={`absolute left-0 flex w-full flex-col rounded p-1 text-[11px] ${i === page ? 'bg-primary-fixed ring-2 ring-primary ring-inset' : 'hover:bg-surface-container-low'}`}
                style={{ top: i * row, height: row - 4 }}
              >
                <div className="h-[120px] w-full overflow-hidden">
                  <PageThumbnail file={file} pageNumber={i + 1} width={80} label={`Page ${i + 1}`} />
                </div>
                <span>
                  Pg {i + 1}
                  {counts[i] ? ` · ${counts[i]} edits` : ''}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}
