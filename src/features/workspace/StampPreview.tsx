'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ic_chevron_left, ic_chevron_right } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { useI18n } from '@/i18n/client';
import { fmt } from '@/i18n/format';
import { openPdf, renderPage } from '@/lib/pdf/render';

export interface PreviewGeometry {
  /** CSS pixels per PDF point. */
  scale: number;
  /** Visual page size in points (rotation applied). */
  widthPt: number;
  heightPt: number;
}

/**
 * Renders a real page with pdf.js and lets the caller overlay an HTML preview
 * of the stamp (page numbers, watermark, crop box…) in page coordinates.
 * The downloaded PDF is produced by pdf-lib; this is a faithful preview.
 */
export function StampPreview({
  file,
  pageCount,
  page,
  onPageChange,
  children,
  maxWidth = 620,
  onDark = false,
}: {
  file: Blob;
  pageCount: number;
  /** 0-based. */
  page: number;
  onPageChange: (page: number) => void;
  children: (geometry: PreviewGeometry) => ReactNode;
  maxWidth?: number;
  /** Rendered on a dark (inverse-surface) backdrop — lightens the pager text. */
  onDark?: boolean;
}) {
  const t = useI18n().m.workspace.stampPreview;
  const boxRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  const [geometry, setGeometry] = useState<PreviewGeometry | null>(null);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(Math.min(maxWidth, Math.floor(entry.contentRect.width))),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [maxWidth]);

  useEffect(() => {
    if (!width) return;
    let cancelled = false;
    (async () => {
      const r = await openPdf(file);
      if (!r.ok || cancelled || !canvasRef.current) return;
      const vp = (await r.doc.getPage(page + 1)).getViewport({ scale: 1 });
      await renderPage(r.doc, page + 1, canvasRef.current, width).catch(() => {});
      if (!cancelled) setGeometry({ scale: width / vp.width, widthPt: vp.width, heightPt: vp.height });
    })();
    return () => {
      cancelled = true;
    };
  }, [file, page, width]);

  return (
    <div className="flex flex-col gap-3">
      <div ref={boxRef} className="flex w-full justify-center rounded-xl bg-surface-container-low p-4">
        <div className="relative overflow-hidden bg-white shadow-lg" style={{ width: width || undefined }}>
          <canvas
            ref={canvasRef}
            className="block h-auto w-full"
            role="img"
            aria-label={fmt(t.previewOf, { number: page + 1 })}
          />
          {geometry && (
            <div className="pointer-events-none absolute inset-0" aria-hidden="true">
              {children(geometry)}
            </div>
          )}
        </div>
      </div>
      <div className="flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(0, page - 1))}
          disabled={page === 0}
          aria-label={t.previousPage}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high disabled:opacity-40"
        >
          <SvgIcon d={ic_chevron_left} size={20} className="rtl:-scale-x-100" />
        </button>
        <span
          className={onDark ? 'text-title-sm text-inverse-on-surface' : 'text-title-sm text-on-surface'}
          aria-live="polite"
        >
          {fmt(t.pageOf, { page: page + 1, total: pageCount })}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(pageCount - 1, page + 1))}
          disabled={page >= pageCount - 1}
          aria-label={t.nextPage}
          className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high disabled:opacity-40"
        >
          <SvgIcon d={ic_chevron_right} size={20} className="rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
}

/** Font stack matching the standard PDF fonts used for stamping (Helvetica). */
export const STAMP_FONT = 'Helvetica, Arial, "Liberation Sans", sans-serif';

const measureCtx = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;

/** Approximate Helvetica text width in points (1pt font → 1px canvas). */
export function measureText(text: string, sizePt: number, bold = false): number {
  if (!measureCtx) return text.length * sizePt * 0.55;
  measureCtx.font = `${bold ? 700 : 400} ${sizePt}px ${STAMP_FONT}`;
  return measureCtx.measureText(text).width;
}
