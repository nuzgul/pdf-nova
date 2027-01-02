'use client';

import { useEffect, useId, useRef, useState } from 'react';
import en from '@/i18n/messages/en/workspaces/compress';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { closePdf, openPdf, renderPage } from '@/lib/pdf/render';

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
  const t = useWorkspaceMessages('compress', en).comparison;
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

  // The compressed result is opened only here: release its pdf.js document when it changes or the view closes.
  useEffect(() => {
    if (after) return () => void closePdf(after);
  }, [after]);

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

  // The slider reveals the compressed render from the right: the stage stays left-to-right in every language.
  return (
    <div ref={box} dir="ltr" className="flex w-full flex-col items-center gap-2">
      <div
        className="relative overflow-hidden rounded-xl bg-white shadow-lg"
        style={{ width: width || undefined }}
      >
        <canvas ref={beforeRef} className="block h-auto w-full" role="img" aria-label={t.originalPage} />
        {after && (
          <canvas
            ref={afterRef}
            className="absolute inset-0 block h-auto w-full"
            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
            role="img"
            aria-label={t.compressedPage}
          />
        )}
        {after && (
          <>
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-primary-container"
              style={{ left: `${split}%` }}
              aria-hidden="true"
            />
            <span className="absolute top-2 left-2 rounded-full bg-on-surface/70 px-2 py-0.5 text-[0.6875rem] text-white">
              {t.original}
            </span>
            <span className="absolute top-2 right-2 rounded-full bg-primary-container px-2 py-0.5 text-[0.6875rem] text-on-primary">
              {t.compressed}
            </span>
          </>
        )}
      </div>
      {after && (
        <label
          htmlFor={id}
          className="flex w-full max-w-md items-center gap-2 text-label-sm text-on-surface-variant"
        >
          {t.original}
          <input
            id={id}
            type="range"
            min={0}
            max={100}
            value={split}
            onChange={(e) => setSplit(Number(e.target.value))}
            className="flex-1 accent-primary"
            aria-label={t.slider}
          />
          {t.compressed}
        </label>
      )}
    </div>
  );
}
