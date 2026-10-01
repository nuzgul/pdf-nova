'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export function ToolStrip({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = ref.current!;
    const update = () =>
      setEdges({ left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 });
    const observer = new ResizeObserver(update);
    observer.observe(el);
    el.addEventListener('scroll', update, { passive: true });
    update();
    let back: ReturnType<typeof setTimeout>;
    const peek = setTimeout(() => {
      if (el.scrollWidth <= el.clientWidth || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      el.scrollTo({ left: 5, behavior: 'smooth' });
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
    <div className="relative min-w-0 rounded-xl bg-surface-container-lowest shadow-sm">
      <div
        ref={ref}
        role="toolbar"
        aria-label="Editing tools"
        className="flex scrollbar-none gap-1 overflow-x-auto p-1 px-8"
      >
        {children}
      </div>
      {(['left', 'right'] as const).map(
        (side) =>
          edges[side] && (
            <button
              key={side}
              type="button"
              aria-label={`Scroll tools ${side}`}
              onClick={() =>
                ref.current?.scrollBy({
                  left: (side === 'right' ? 1 : -1) * ref.current.clientWidth * 0.7,
                  behavior: 'smooth',
                })
              }
              className={`absolute top-0 bottom-0 z-10 w-7 rounded-lg bg-surface-container-lowest text-xl shadow-sm ${side === 'left' ? 'left-0' : 'right-0'}`}
            >
              {side === 'left' ? '‹' : '›'}
            </button>
          ),
      )}
    </div>
  );
}
