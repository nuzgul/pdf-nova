'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useI18n } from '@/i18n/client';
import { openPdf, renderPage } from '@/lib/pdf/render';
import { cn } from '@/lib/utils/cn';

/**
 * Lazily rendered page preview: pdf.js draws the page only when the thumbnail
 * scrolls into view, at the thumbnail's CSS width. Rotation is applied visually.
 */
export function PageThumbnail({
  file,
  pageNumber,
  rotation = 0,
  width = 140,
  className,
  overlay,
  dimmed,
  label,
}: {
  file: Blob;
  /** 1-based. */
  pageNumber: number;
  /** Extra clockwise rotation to preview. */
  rotation?: number;
  width?: number;
  className?: string;
  overlay?: ReactNode;
  dimmed?: boolean;
  label: string;
}) {
  const t = useI18n().m.workspace.pageThumbnail;
  const ref = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);
  const [state, setState] = useState<'idle' | 'done' | 'error'>('idle');

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible) return;
    let cancelled = false;
    const abort = new AbortController();
    const canvas = canvasRef.current;
    (async () => {
      setState('idle');
      const result = await openPdf(file);
      if (cancelled || !result.ok || !canvasRef.current) {
        if (!result.ok) setState('error');
        return;
      }
      try {
        await renderPage(result.doc, pageNumber, canvasRef.current, width, rotation, abort.signal);
        if (!cancelled) setState('done');
      } catch (err) {
        // Diagnostics only: error type/message, never document content.
        if (!cancelled) console.warn('[thumbnail] render failed:', (err as Error)?.name);
        if (!cancelled) setState('error');
      }
    })();
    return () => {
      cancelled = true;
      abort.abort();
      if (canvas) {
        canvas.width = 0;
        canvas.height = 0;
      }
    };
  }, [visible, file, pageNumber, rotation, width]);

  return (
    <div
      ref={ref}
      className={cn(
        'relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded bg-surface-container-lowest shadow-inner',
        className,
      )}
    >
      {visible && (
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={label}
          className={cn(
            'max-h-full max-w-full object-contain shadow-sm transition-opacity',
            state === 'done' ? 'opacity-100' : 'opacity-0',
            dimmed && 'opacity-30 grayscale',
          )}
        />
      )}
      {state !== 'done' && (
        <div aria-hidden="true" className="absolute inset-3 flex flex-col gap-1.5">
          <div className="h-1.5 w-1/2 rounded bg-primary/20" />
          <div className="h-1 w-full rounded bg-surface-container-high" />
          <div className="h-1 w-full rounded bg-surface-container-high" />
          <div className="h-1 w-4/5 rounded bg-surface-container-high" />
          {state === 'error' && (
            <span className="mt-auto text-[0.625rem] text-on-surface-variant">{t.previewUnavailable}</span>
          )}
        </div>
      )}
      {overlay}
    </div>
  );
}
