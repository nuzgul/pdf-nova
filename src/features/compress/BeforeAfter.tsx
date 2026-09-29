'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { openPdf, renderPage } from '@/lib/pdf/render';

/**
 * Before/after page comparison (Stitch "Visual Diff Inspector"): the original
 * and compressed renders are stacked and a range slider reveals one or the
 * other. Keyboard accessible through the native range input.
 */
export function BeforeAfter({
  before,
  after,
  page = 1,
}: {
  before: Blob;
  after: Blob | null;
  page?: number;
}) {
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLCanvasElement>(null);
  const afterRef = useRef<HTMLCanvasElement>(null);
  const [split, setSplit] = useState(50);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(Math.min(560, Math.floor(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!width) return;
    let cancelled = false;
    (async () => {
      const a = await openPdf(before);
      if (!cancelled && a.ok && beforeRef.current)
        await renderPage(a.doc, page, beforeRef.current, width).catch(() => {});
      if (after) {
        const b = await openPdf(after);
        if (!cancelled && b.ok && afterRef.current)
          await renderPage(b.doc, page, afterRef.current, width).catch(() => {});
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [before, after, page, width]);

  return (
    <div ref={box} className="flex w-full flex-col items-center gap-2">
      <div
        className="relative overflow-hidden rounded-xl bg-white shadow-lg"
        style={{ width: width || undefined }}
      >
        <canvas ref={beforeRef} className="block h-auto w-full" role="img" aria-label="Original page" />
        {after && (
          <canvas
            ref={afterRef}
            className="absolute inset-0 block h-auto w-full"
            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
            role="img"
            aria-label="Compressed page"
          />
        )}
        {after && (
          <>
            <div
              className="bg-primary-container pointer-events-none absolute inset-y-0 w-0.5"
              style={{ left: `${split}%` }}
              aria-hidden="true"
            />
            <span className="bg-on-surface/70 absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] text-white">
              Original
            </span>
            <span className="bg-primary-container text-on-primary absolute top-2 right-2 rounded-full px-2 py-0.5 text-[11px]">
              Compressed
            </span>
          </>
        )}
      </div>
      {after && (
        <label
          htmlFor={id}
          className="text-label-sm text-on-surface-variant flex w-full max-w-md items-center gap-2"
        >
          Original
          <input
            id={id}
            type="range"
            min={0}
            max={100}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            className="accent-primary flex-1"
            aria-label="Compare original and compressed"
          />
          Compressed
        </label>
      )}
    </div>
  );
}
