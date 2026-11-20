'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { buttonClasses } from '@/components/ui/Button';
import { fmt } from '@/i18n/format';
import type scanEn from '@/i18n/messages/en/workspaces/scan';
import { FULL_QUAD, type Point, type Quad } from '@/lib/scan/types';
import { moveCorner, type PhotoUrl } from './scan-state';

type Strings = typeof scanEn;

const NAMES = ['tl', 'tr', 'br', 'bl'] as const;
const MAGNIFIER = 112;
const ZOOM = 3;
const STEP = 0.004;

/**
 * The original photo with the page outline: four round handles (22 px, 44 px hit area), dragged with Pointer
 * Events or moved with the arrow keys. Coordinates are 0…1 of the photo; the SVG viewBox is the photo's pixel
 * size, so handles stay exact however the editor is resized.
 */
export function CornerEditor({
  t,
  photo,
  start,
  auto,
  onApply,
  onCancel,
}: {
  t: Strings;
  photo: PhotoUrl;
  start: Quad;
  /** The detected corners. */
  auto: Quad;
  onApply: (quad: Quad) => void;
  onCancel: () => void;
}) {
  const [quad, setQuad] = useState<Quad>(start);
  const quadRef = useRef(quad);
  const svg = useRef<SVGSVGElement>(null);
  const frame = useRef(0);
  const pending = useRef<{ index: number; p: Point } | null>(null);
  const [drag, setDrag] = useState<number | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const { width: W, height: H } = photo;
  const unit = box.w ? W / box.w : 1; // viewBox units per screen pixel

  const commit = useCallback((next: Quad) => {
    quadRef.current = next;
    setQuad(next);
  }, []);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onCancel();
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      cancelAnimationFrame(frame.current);
    };
  }, [onCancel]);

  const toPhoto = (e: PointerEvent): Point => {
    const r = svg.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  const flush = () => {
    frame.current = 0;
    const job = pending.current;
    pending.current = null;
    if (!job) return;
    const next = moveCorner(quadRef.current, job.index, job.p);
    if (next) commit(next);
  };

  const onMove = (e: PointerEvent, index: number) => {
    if (drag !== index) return;
    pending.current = { index, p: toPhoto(e) };
    if (!frame.current) frame.current = requestAnimationFrame(flush);
  };

  const onKey = (e: KeyboardEvent, index: number) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const s = e.shiftKey ? STEP * 6 : STEP;
    const c = quadRef.current[index];
    const next = moveCorner(quadRef.current, index, { x: c.x + d[0] * s, y: c.y + d[1] * s });
    if (next) commit(next);
  };

  const active = drag === null ? null : quad[drag];
  const r = 11 * unit;
  const hit = 22 * unit;
  const points = quad.map((p) => `${p.x * W},${p.y * H}`).join(' ');

  return (
    <div className="flex flex-col gap-3" data-scan-corners>
      <div>
        <h2 className="text-title-md text-on-surface">{t.corners.title}</h2>
        <p className="text-body-sm text-on-surface-variant">{t.corners.help}</p>
      </div>
      <div
        // The margin keeps handles on the photo's own edge (whole photo, a page touching the frame) grabbable.
        className="relative mx-auto my-5 touch-none select-none"
        style={{ width: `min(100% - 2.5rem, ${(70 * W) / H}dvh)` }}
      >
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="group"
          aria-label={t.corners.photoLabel}
          className="block w-full overflow-visible"
          style={{ aspectRatio: `${W} / ${H}` }}
        >
          <image href={photo.url} width={W} height={H} />
          <path
            d={`M0 0H${W}V${H}H0Z M${points.replaceAll(' ', 'L')}Z`}
            fillRule="evenodd"
            className="fill-black/50"
          />
          <polygon
            points={points}
            fill="none"
            className="stroke-white"
            strokeWidth={2}
            vectorEffect="non-scaling-stroke"
          />
          {quad.map((p, i) => (
            <g
              key={i}
              data-scan-corner={i}
              role="slider"
              tabIndex={0}
              aria-label={fmt(t.corners.handle, { name: t.corners.names[NAMES[i]] })}
              aria-valuetext={`${Math.round(p.x * 100)}%, ${Math.round(p.y * 100)}%`}
              aria-valuenow={Math.round(p.x * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              className="cursor-grab outline-none [&:focus-visible>circle:nth-child(2)]:stroke-primary-container"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                setDrag(i);
              }}
              onPointerMove={(e) => onMove(e, i)}
              onPointerUp={() => setDrag(null)}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => onKey(e, i)}
            >
              <circle cx={p.x * W} cy={p.y * H} r={hit} fill="transparent" />
              <circle
                cx={p.x * W}
                cy={p.y * H}
                r={r}
                className="fill-primary-container/80 stroke-white"
                strokeWidth={2.5 * unit}
              />
            </g>
          ))}
        </svg>
        {active && box.w > 0 && (
          <div
            aria-hidden
            className={`pointer-events-none absolute top-2 overflow-hidden rounded-full border-2 border-white shadow-lg ${
              active.x < 0.5 ? 'end-2' : 'start-2'
            }`}
            style={{
              width: MAGNIFIER,
              height: MAGNIFIER,
              backgroundImage: `url(${photo.url})`,
              backgroundSize: `${box.w * ZOOM}px ${box.h * ZOOM}px`,
              backgroundPosition: `${MAGNIFIER / 2 - active.x * box.w * ZOOM}px ${MAGNIFIER / 2 - active.y * box.h * ZOOM}px`,
            }}
          >
            <span className="absolute start-1/2 top-0 h-full w-px bg-primary-container" />
            <span className="absolute start-0 top-1/2 h-px w-full bg-primary-container" />
          </div>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => commit(auto)}
          className={buttonClasses({ variant: 'tonal', size: 'sm' })}
        >
          {t.corners.auto}
        </button>
        <button
          type="button"
          onClick={() => commit(FULL_QUAD)}
          className={buttonClasses({ variant: 'tonal', size: 'sm' })}
        >
          {t.corners.whole}
        </button>
        <span className="flex-1" />
        <button
          type="button"
          onClick={onCancel}
          className={buttonClasses({ variant: 'neutral', size: 'sm' })}
        >
          {t.corners.cancel}
        </button>
        <button
          type="button"
          onClick={() => onApply(quad)}
          className={buttonClasses({ variant: 'solid', size: 'sm' })}
        >
          {t.corners.apply}
        </button>
      </div>
    </div>
  );
}
