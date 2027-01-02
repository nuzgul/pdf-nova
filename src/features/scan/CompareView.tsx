'use client';

/* eslint-disable @next/next/no-img-element -- local blob previews */
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { ic_drag_indicator } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import type scanEn from '@/i18n/messages/en/workspaces/scan';
import { cn } from '@/lib/utils/cn';
import type { PhotoUrl } from './scan-state';

type Strings = typeof scanEn;

/**
 * Real before/after of one page: the original photo and the processed scan in the same box, a draggable divider
 * (pointer and arrow keys), a 1×/2× zoom (scroll to pan) and, for phones, a press-and-hold "Show original".
 */
export function CompareView({ t, before, after }: { t: Strings; before: PhotoUrl; after: PhotoUrl }) {
  const [split, setSplit] = useState(50);
  const [zoom, setZoom] = useState<1 | 2>(1);
  const [holding, setHolding] = useState(false);
  const content = useRef<HTMLDivElement>(null);
  const frame = useRef(0);
  const drag = useRef(false);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const place = (e: PointerEvent) => {
    const r = content.current!.getBoundingClientRect();
    const value = Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100));
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => setSplit(value));
  };
  const onKey = (e: KeyboardEvent) => {
    const step = e.shiftKey ? 20 : 5;
    const next =
      e.key === 'ArrowLeft'
        ? split - step
        : e.key === 'ArrowRight'
          ? split + step
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    setSplit(Math.min(100, Math.max(0, next)));
  };

  const at = holding ? 100 : split;
  const label = 'absolute top-2 rounded bg-black/60 px-2 py-0.5 text-label-sm font-semibold text-white';
  return (
    <div className="flex flex-col gap-2" data-scan-compare>
      <div
        dir="ltr"
        className={cn(
          'max-h-[70dvh] overflow-auto rounded-lg bg-surface-container-low',
          zoom === 2 && 'touch-pan-x touch-pan-y',
        )}
      >
        <div
          ref={content}
          className="relative select-none"
          style={{ width: `${zoom * 100}%`, aspectRatio: `${before.width} / ${before.height}` }}
        >
          <img
            src={after.url}
            alt={t.compare.scanAlt}
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain"
          />
          <img
            src={before.url}
            alt={t.compare.originalAlt}
            draggable={false}
            className="absolute inset-0 h-full w-full object-contain"
            style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
          />
          <span className={cn(label, 'start-2')}>{t.compare.original}</span>
          <span className={cn(label, 'end-2')}>{t.compare.scan}</span>
          <div
            role="slider"
            tabIndex={0}
            aria-label={t.compare.divider}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(at)}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = true;
              place(e);
            }}
            onPointerMove={(e) => drag.current && place(e)}
            onPointerUp={() => (drag.current = false)}
            onPointerCancel={() => (drag.current = false)}
            className="group absolute inset-y-0 w-11 -translate-x-1/2 cursor-ew-resize touch-none outline-none"
            style={{ left: `${at}%` }}
          >
            <span className="absolute inset-y-0 start-1/2 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/0.4)]" />
            <span className="absolute start-1/2 top-1/2 flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-primary shadow-md group-focus-visible:ring-2 group-focus-visible:ring-primary-container">
              <SvgIcon d={ic_drag_indicator} size={20} />
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <div
          role="radiogroup"
          aria-label={t.compare.zoom}
          className="flex gap-1 rounded-lg bg-surface-container-low p-1"
        >
          {([1, 2] as const).map((z) => (
            <button
              key={z}
              type="button"
              role="radio"
              aria-checked={zoom === z}
              onClick={() => setZoom(z)}
              className={cn(
                'min-h-9 min-w-11 rounded px-2.5 text-label-md pointer-coarse:min-h-11',
                zoom === z ? 'bg-primary font-semibold text-on-primary' : 'text-on-surface-variant',
              )}
            >
              {z === 1 ? t.compare.zoom1 : t.compare.zoom2}
            </button>
          ))}
        </div>
        <button
          type="button"
          onPointerDown={() => setHolding(true)}
          onPointerUp={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onContextMenu={(e) => e.preventDefault()}
          className="min-h-11 touch-none rounded-lg bg-surface-container-high px-4 text-label-md font-semibold text-on-surface select-none sm:hidden"
        >
          {t.compare.hold}
        </button>
      </div>
    </div>
  );
}
