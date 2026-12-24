'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/redact';
import { useWorkspaceMessages } from '@/i18n/workspace';
import type { Rect } from '@/lib/redact/find';

export interface Mark {
  id: string;
  page: number;
  rect: Rect;
  /** Matched text for search marks (shown in the list; never sent anywhere). */
  label?: string;
}

/**
 * One page with its redaction marks. Drag on the page to draw a box; select a
 * mark and press Delete (or its × button) to remove it. The overlay uses page
 * points as its coordinate system, so what you see is what gets painted.
 */
export function RedactStage({
  doc,
  pageIndex,
  marks,
  selectedId,
  onSelect,
  onAdd,
  onRemove,
}: {
  doc: PDFDocumentProxy;
  pageIndex: number;
  marks: Mark[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onAdd: (rect: Rect) => void;
  onRemove: (id: string) => void;
}) {
  const t = useWorkspaceMessages('redact', en);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [cssWidth, setCssWidth] = useState(0);
  const [draft, setDraft] = useState<{ x0: number; y0: number; x1: number; y1: number } | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) =>
      setCssWidth(Math.min(900, Math.floor(entry.contentRect.width))),
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!cssWidth) return;
    let cancelled = false;
    let task: { cancel: () => void; promise: Promise<void> } | null = null;
    (async () => {
      const page = await doc.getPage(pageIndex + 1);
      if (cancelled || !canvasRef.current) return;
      const base = page.getViewport({ scale: 1 });
      setSize({ w: base.width, h: base.height });
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const viewport = page.getViewport({ scale: (cssWidth / base.width) * dpr });
      const canvas = canvasRef.current;
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      task = page.render({ canvas, viewport });
      await task.promise.catch(() => {});
    })();
    return () => {
      cancelled = true;
      task?.cancel();
    };
  }, [doc, pageIndex, cssWidth]);

  const toPoint = (e: { clientX: number; clientY: number }) => {
    const box = svgRef.current!.getBoundingClientRect();
    const k = size!.w / box.width;
    return {
      x: Math.min(size!.w, Math.max(0, (e.clientX - box.left) * k)),
      y: Math.min(size!.h, Math.max(0, (e.clientY - box.top) * k)),
    };
  };

  function onDown(e: ReactPointerEvent<SVGSVGElement>) {
    if (e.button !== 0 || !size) return;
    onSelect(null);
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toPoint(e);
    setDraft({ x0: p.x, y0: p.y, x1: p.x, y1: p.y });
  }
  function onMove(e: ReactPointerEvent<SVGSVGElement>) {
    if (!draft) return;
    const p = toPoint(e);
    setDraft({ ...draft, x1: p.x, y1: p.y });
  }
  function onUp() {
    if (!draft) return;
    const rect = {
      x: Math.min(draft.x0, draft.x1),
      y: Math.min(draft.y0, draft.y1),
      w: Math.abs(draft.x1 - draft.x0),
      h: Math.abs(draft.y1 - draft.y0),
    };
    setDraft(null);
    if (rect.w >= 3 && rect.h >= 3) onAdd(rect);
  }

  const cross = size ? Math.max(6, size.w / 70) : 8;
  return (
    <div ref={wrapRef} className="w-full">
      <div className="relative mx-auto bg-white shadow-md" style={{ width: cssWidth || undefined }}>
        <canvas ref={canvasRef} className="block h-auto w-full" aria-hidden="true" />
        {size && (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${size.w} ${size.h}`}
            className="absolute inset-0 h-full w-full cursor-crosshair touch-none"
            role="application"
            aria-label={fmt(t.page.stage, { page: pageIndex + 1 })}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={() => setDraft(null)}
          >
            {marks.map((m, i) => {
              const selected = m.id === selectedId;
              return (
                <g key={m.id} data-mark-id={m.id}>
                  <rect
                    x={m.rect.x}
                    y={m.rect.y}
                    width={m.rect.w}
                    height={m.rect.h}
                    fill="#000"
                    fillOpacity={0.72}
                    stroke={selected ? '#4648d4' : '#b3261e'}
                    strokeWidth={selected ? 2 : 1}
                    vectorEffect="non-scaling-stroke"
                    className="cursor-pointer"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onSelect(m.id);
                    }}
                  />
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={fmt(m.label ? t.page.removeMarkNamed : t.page.removeMark, {
                      number: i + 1,
                      label: m.label ?? '',
                    })}
                    className="cursor-pointer outline-none focus-visible:[&>circle]:stroke-[#4648d4]"
                    onPointerDown={(e) => {
                      e.stopPropagation();
                      onRemove(m.id);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Delete' || e.key === 'Backspace') {
                        e.preventDefault();
                        onRemove(m.id);
                      }
                    }}
                  >
                    <circle
                      cx={m.rect.x + m.rect.w}
                      cy={m.rect.y}
                      r={cross}
                      fill="#fff"
                      stroke="#b3261e"
                      strokeWidth={1.5}
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d={`M${m.rect.x + m.rect.w - cross / 2.5} ${m.rect.y - cross / 2.5}l${(cross / 2.5) * 2} ${(cross / 2.5) * 2}m0 ${-(cross / 2.5) * 2}l${-(cross / 2.5) * 2} ${(cross / 2.5) * 2}`}
                      stroke="#b3261e"
                      strokeWidth={1.5}
                      vectorEffect="non-scaling-stroke"
                    />
                  </g>
                </g>
              );
            })}
            {draft && (
              <rect
                x={Math.min(draft.x0, draft.x1)}
                y={Math.min(draft.y0, draft.y1)}
                width={Math.abs(draft.x1 - draft.x0)}
                height={Math.abs(draft.y1 - draft.y0)}
                fill="#000"
                fillOpacity={0.4}
                stroke="#b3261e"
                strokeDasharray="4 3"
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>
        )}
      </div>
    </div>
  );
}
