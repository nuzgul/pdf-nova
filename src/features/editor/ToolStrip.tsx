'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';

export function ToolStrip({ children, end }: { children: ReactNode; end?: ReactNode }) {
  const t = useWorkspaceMessages('editor', en);
  const ref = useRef<HTMLDivElement>(null);
  // "start" is the side of the first tool: left in left-to-right languages, right in Arabic (where scrollLeft is <= 0).
  const [edges, setEdges] = useState({ start: false, end: false });
  useEffect(() => {
    const el = ref.current!;
    const direction = () => (getComputedStyle(el).direction === 'rtl' ? -1 : 1);
    const update = () => {
      const scrolled = Math.abs(el.scrollLeft);
      setEdges({ start: scrolled > 1, end: scrolled + el.clientWidth < el.scrollWidth - 1 });
    };
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    update();
    let back: ReturnType<typeof setTimeout>;
    const peek = setTimeout(() => {
      if (el.scrollWidth <= el.clientWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.scrollTo({ left: 5 * direction(), behavior: 'smooth' });
      back = setTimeout(() => el.scrollTo({ left: 0, behavior: 'smooth' }), 260);
    }, 350);
    return () => {
      observer.disconnect();
      el.removeEventListener('scroll', update);
      clearTimeout(peek);
      clearTimeout(back);
    };
  }, []);
  return (
    // On a phone the end group is a line of its own, from edge to edge (the page, the zoom, then the menu).
    <div className="flex shrink-0 flex-wrap items-center rounded-xl bg-surface-container-lowest shadow-sm sm:flex-nowrap">
      <div className="relative min-w-0 flex-1 max-sm:basis-full">
        <div
          ref={ref}
          role="toolbar"
          aria-label={t.toolbar.toolsLabel}
          className="flex scrollbar-none gap-1 overflow-x-auto p-0.5 px-8"
        >
          {children}
        </div>
        {(['start', 'end'] as const).map(
          (side) =>
            edges[side] && (
              <button
                key={side}
                type="button"
                aria-label={side === 'start' ? t.toolbar.scrollBack : t.toolbar.scrollForward}
                onClick={() => {
                  const el = ref.current;
                  if (!el) return;
                  const direction = getComputedStyle(el).direction === 'rtl' ? -1 : 1;
                  el.scrollBy({
                    left: (side === 'end' ? 1 : -1) * direction * el.clientWidth * 0.7,
                    behavior: 'smooth',
                  });
                }}
                className={`absolute top-0 bottom-0 z-10 w-7 rounded-lg bg-surface-container-lowest text-xl shadow-sm ${side === 'start' ? 'start-0' : 'end-0'}`}
              >
                {/* Mirrored by the browser in right-to-left text. */}
                {side === 'start' ? '‹' : '›'}
              </button>
            ),
        )}
      </div>
      {end && (
        <div className="ms-auto flex min-h-8 shrink-0 items-center gap-2 px-1 max-sm:basis-full max-sm:justify-between max-sm:gap-0.5">
          {end}
        </div>
      )}
    </div>
  );
}
