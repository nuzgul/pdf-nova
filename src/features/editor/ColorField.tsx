'use client';

import { useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { ic_check, ic_colorize } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { cn } from '@/lib/utils/cn';
import {
  cssColor,
  fullHex,
  hexToHsv,
  hexToRgb,
  hsvToHex,
  normalizeHex,
  pushRecent,
  readableOn,
  rgbToHex,
  THEME_COLORS,
  type Hsv,
} from './color';
import { NumberField } from './NumberField';

const POPOVER = typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;
const POPOVER_WIDTH = 240;
const CHECKER = 'repeating-conic-gradient(#d6d3d1 0 25%, #ffffff 0 50%) 0 0 / 8px 8px';
const HUE = 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)';
const RANGE =
  'h-3 w-full cursor-pointer appearance-none rounded-full outline-none focus-visible:ring-2 focus-visible:ring-primary-container [&::-moz-range-thumb]:h-4 [&::-moz-range-thumb]:w-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-moz-range-thumb]:shadow [&::-moz-range-track]:bg-transparent [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow';
const FIELD_LABEL = 'text-[0.6875rem] font-medium text-on-surface-variant';

/** Colours picked in this session, newest first (shared by every colour field). */
let recentColors: string[] = [];
function rememberColor(hex: string) {
  recentColors = pushRecent(recentColors, hex);
}

const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
/** A colour over a checkerboard, so transparency is visible. */
const swatch = (hex: string, alpha = 1): CSSProperties => ({
  background: `linear-gradient(${cssColor(hex, alpha)}, ${cssColor(hex, alpha)}), ${CHECKER}`,
});

interface EyeDropperApi {
  open(): Promise<{ sRGBHex: string }>;
}

/**
 * Hex text input with a local draft: a complete #rrggbb applies while typing;
 * shorthand (#36c) applies on blur or Enter; anything else is discarded on blur.
 * Escape restores the colour from before the edit.
 */
function HexInput({
  id,
  value,
  onChange,
  onCommit,
  disabled,
  className,
}: {
  id?: string;
  value: string | null;
  onChange: (hex: string) => void;
  /** Called on blur/Enter when the colour differs from the one at focus. */
  onCommit?: (hex: string) => void;
  disabled?: boolean;
  className?: string;
}) {
  const t = useWorkspaceMessages('editor', en);
  const [draft, setDraft] = useState<string | null>(null);
  const atFocus = useRef(value);
  const invalid = draft !== null && !normalizeHex(draft);
  const commit = () => {
    const hex = draft === null ? null : normalizeHex(draft);
    if (hex && hex !== value) onChange(hex);
    const final = hex ?? value;
    if (final && final !== atFocus.current) onCommit?.(final);
    atFocus.current = final;
    setDraft(null);
  };
  return (
    <input
      id={id}
      type="text"
      spellCheck={false}
      autoComplete="off"
      maxLength={7}
      placeholder={value === null ? t.colors.none : undefined}
      disabled={disabled}
      aria-invalid={invalid || undefined}
      value={draft ?? value ?? ''}
      onFocus={() => {
        atFocus.current = value;
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        const hex = fullHex(e.target.value);
        if (hex && hex !== value) onChange(hex);
      }}
      onBlur={commit}
      onKeyDown={(e) => {
        if (e.key === 'Enter') commit();
        else if (e.key === 'Escape') {
          setDraft(null);
          if (atFocus.current && atFocus.current !== value) onChange(atFocus.current);
        }
      }}
      className={cn(
        'h-8 min-w-0 rounded-lg bg-surface-container-low px-2 text-label-md text-on-surface outline-none focus-visible:ring-2 focus-visible:ring-primary-container disabled:opacity-40',
        invalid && 'ring-2 ring-error/60',
        className,
      )}
    />
  );
}

function Swatches({
  title,
  colors,
  value,
  onPick,
}: {
  title: string;
  colors: readonly { hex: string; name?: string }[];
  value: string;
  onPick: (hex: string) => void;
}) {
  if (!colors.length) return null;
  return (
    <div className="flex flex-col gap-1" role="group" aria-label={title}>
      <span className={FIELD_LABEL}>{title}</span>
      <div className="grid grid-cols-8 gap-1">
        {colors.map((c) => (
          <button
            key={c.hex}
            type="button"
            aria-label={c.name ? `${c.name} ${c.hex}` : c.hex}
            title={c.name ? `${c.name} ${c.hex}` : c.hex}
            aria-pressed={c.hex === value}
            onClick={() => onPick(c.hex)}
            className="flex aspect-square items-center justify-center rounded-md border border-hairline outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
            style={{ background: c.hex }}
          >
            {c.hex === value && <SvgIcon d={ic_check} size={14} style={{ color: readableOn(c.hex) }} />}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Colour picker body: saturation/brightness square, hue and opacity sliders,
 * HEX and RGB fields, eyedropper (only where the browser has one) and the
 * Recent / Document / Theme swatches. Every change is applied immediately.
 */
export function ColorPicker({
  value,
  onChange,
  opacity,
  onOpacity,
  documentColors = [],
  recent = [],
}: {
  value: string;
  onChange: (hex: string) => void;
  opacity?: number;
  onOpacity?: (opacity: number) => void;
  documentColors?: readonly string[];
  recent?: readonly string[];
}) {
  const t = useWorkspaceMessages('editor', en);
  const hexId = useId();
  const hex = normalizeHex(value) ?? '#000000';
  const rgb = hexToRgb(hex)!;
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  // Follow colours set elsewhere (HEX, RGB, swatches, undo) without losing the hue of grays.
  const [seen, setSeen] = useState(hex);
  if (hex !== seen) {
    setSeen(hex);
    if (hsvToHex(hsv) !== hex) setHsv(hexToHsv(hex, hsv.h));
  }
  const change = (next: Hsv) => {
    setHsv(next);
    onChange(hsvToHex(next));
  };
  const pickArea = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    change({
      h: hsv.h,
      s: clamp01((e.clientX - r.left) / r.width),
      v: 1 - clamp01((e.clientY - r.top) / r.height),
    });
  };
  const eyeDropper =
    typeof window !== 'undefined' && 'EyeDropper' in window
      ? (window as unknown as { EyeDropper: new () => EyeDropperApi }).EyeDropper
      : null;
  const alpha = opacity ?? 1;
  const percent = (n: number) => Math.round(n * 100);

  return (
    <div className="flex flex-col gap-3">
      <div
        role="slider"
        tabIndex={0}
        aria-label={t.colors.saturation}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent(hsv.s)}
        aria-valuetext={fmt(t.colors.saturationValue, {
          saturation: percent(hsv.s),
          brightness: percent(hsv.v),
        })}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pickArea(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) pickArea(e);
        }}
        onKeyDown={(e) => {
          const d = e.shiftKey ? 0.1 : 0.01;
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-d, 0],
            ArrowRight: [d, 0],
            ArrowUp: [0, d],
            ArrowDown: [0, -d],
          };
          const move = moves[e.key];
          if (!move) return;
          e.preventDefault();
          change({ ...hsv, s: clamp01(hsv.s + move[0]), v: clamp01(hsv.v + move[1]) });
        }}
        className="relative h-32 w-full shrink-0 cursor-crosshair touch-none rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary-container"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, ${hsvToHex({ h: hsv.h, s: 1, v: 1 })})`,
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.45)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }}
        />
      </div>

      <div className="flex items-center gap-2">
        {eyeDropper && (
          <button
            type="button"
            aria-label={t.colors.eyedropper}
            title={t.colors.eyedropper}
            onClick={async () => {
              try {
                const picked = normalizeHex((await new eyeDropper().open()).sRGBHex);
                if (picked) onChange(picked);
              } catch {
                /* Cancelled with Escape. */
              }
            }}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none"
          >
            <SvgIcon d={ic_colorize} size={18} />
          </button>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            type="range"
            aria-label={t.colors.hue}
            min={0}
            max={359}
            value={Math.round(hsv.h) % 360}
            onChange={(e) => change({ ...hsv, h: Number(e.target.value) })}
            className={RANGE}
            style={{ background: HUE }}
          />
          {onOpacity && (
            <div className="flex items-center gap-2">
              <input
                type="range"
                aria-label={t.colors.opacity}
                min={0}
                max={100}
                value={percent(alpha)}
                onChange={(e) => onOpacity(Number(e.target.value) / 100)}
                className={RANGE}
                style={{ background: `linear-gradient(to right, transparent, ${hex}), ${CHECKER}` }}
              />
              <span className="w-9 shrink-0 text-end text-[0.6875rem] text-on-surface-variant tabular-nums">
                {percent(alpha)}%
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[76px_repeat(3,minmax(0,1fr))] gap-1.5">
        <div className="flex flex-col gap-0.5">
          <label htmlFor={hexId} className={FIELD_LABEL}>
            {t.colors.hex}
          </label>
          <HexInput id={hexId} value={hex} onChange={onChange} className="w-full" />
        </div>
        {(['r', 'g', 'b'] as const).map((c) => (
          <NumberField
            key={c}
            label={{ r: t.colors.red, g: t.colors.green, b: t.colors.blue }[c]}
            suffix=""
            value={rgb[c]}
            min={0}
            max={255}
            decimals={0}
            onChange={(v) => onChange(rgbToHex({ ...rgb, [c]: v }))}
          />
        ))}
      </div>

      <Swatches
        title={t.colors.recent}
        colors={recent.map((c) => ({ hex: c }))}
        value={hex}
        onPick={onChange}
      />
      <Swatches
        title={t.colors.document}
        colors={documentColors.flatMap((c) => {
          const h = normalizeHex(c);
          return h ? [{ hex: h }] : [];
        })}
        value={hex}
        onPick={onChange}
      />
      <Swatches
        title={t.colors.theme}
        colors={THEME_COLORS.map((c) => ({
          hex: c.hex,
          name: t.colors.themeNames[c.key as keyof typeof t.colors.themeNames] ?? c.name,
        }))}
        value={hex}
        onPick={onChange}
      />
    </div>
  );
}

/** Opens below the row's swatch and HEX field (right-aligned), or above when there is more room there. */
function place(pop: HTMLElement, anchor: HTMLElement) {
  const r = anchor.getBoundingClientRect();
  const vw = document.documentElement.clientWidth;
  const vh = window.innerHeight;
  const below = vh - r.bottom;
  const down = below >= 340 || below >= r.top;
  Object.assign(pop.style, {
    left: `${Math.max(8, Math.min(r.right - POPOVER_WIDTH, vw - POPOVER_WIDTH - 8))}px`,
    right: 'auto',
    top: down ? `${r.bottom + 6}px` : 'auto',
    bottom: down ? 'auto' : `${vh - r.top + 6}px`,
    maxHeight: `${Math.max(160, (down ? below : r.top) - 14)}px`,
  });
}

/**
 * Inspector colour row: label, optional None toggle, swatch and HEX field. The
 * swatch opens the picker in a native popover (top layer, so the scrolling
 * Inspector never clips it; Escape and outside clicks close it).
 */
export function ColorField({
  label,
  value,
  onChange,
  allowNone,
  opacity,
  onOpacity,
  documentColors,
}: {
  label: string;
  value: string | null;
  onChange: (v: string | null) => void;
  allowNone?: boolean;
  /** The object's opacity, edited by the picker's opacity slider (omit to hide it). */
  opacity?: number;
  onOpacity?: (opacity: number) => void;
  documentColors?: readonly string[];
}) {
  const t = useWorkspaceMessages('editor', en);
  const hexId = useId();
  const popId = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const atOpen = useRef(value);

  useEffect(() => {
    const el = pop.current;
    if (!open || !el) return;
    // The popover is fixed in the top layer: keep it next to its swatch when the page or Inspector scrolls.
    const follow = (e: Event) => {
      if (anchor.current && !(e.target instanceof Node && el.contains(e.target))) place(el, anchor.current);
    };
    window.addEventListener('scroll', follow, true);
    window.addEventListener('resize', follow);
    return () => {
      window.removeEventListener('scroll', follow, true);
      window.removeEventListener('resize', follow);
    };
  }, [open]);

  return (
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={hexId} className="text-label-md text-on-surface">
        {label}
      </label>
      <div ref={anchor} className="flex items-center gap-1.5">
        {allowNone && (
          <button
            type="button"
            aria-pressed={value === null}
            onClick={() => onChange(value === null ? '#111827' : null)}
            className={cn(
              'rounded-md px-2 py-1 text-[0.6875rem] font-semibold',
              value === null
                ? 'bg-primary-container text-on-primary'
                : 'bg-surface-container-low text-on-surface-variant',
            )}
          >
            {t.colors.none}
          </button>
        )}
        {POPOVER ? (
          <button
            type="button"
            popoverTarget={popId}
            disabled={value === null}
            aria-label={fmt(t.colors.picker, { label })}
            aria-haspopup="dialog"
            aria-expanded={open}
            onKeyDown={(e) => {
              // Enter/Space open the picker and Escape closes it; the editor's shortcuts must not also
              // start inline editing (Enter) or deselect the object (Escape).
              if (e.key === 'Enter' || e.key === ' ' || (e.key === 'Escape' && open)) e.stopPropagation();
            }}
            className="h-8 w-8 shrink-0 rounded-md border border-hairline focus-visible:ring-2 focus-visible:ring-primary-container focus-visible:outline-none disabled:opacity-40"
            style={value === null ? undefined : swatch(value, opacity)}
          />
        ) : (
          <span
            aria-hidden="true"
            className={cn(
              'h-8 w-8 shrink-0 rounded-md border border-hairline',
              value === null && 'opacity-40',
            )}
            style={value === null ? undefined : swatch(value, opacity)}
          />
        )}
        <HexInput
          id={hexId}
          value={value}
          disabled={value === null}
          onChange={onChange}
          onCommit={rememberColor}
          className="w-[74px]"
        />
      </div>
      {POPOVER && (
        <div
          ref={pop}
          id={popId}
          popover="auto"
          role="dialog"
          aria-label={fmt(t.colors.picker, { label })}
          onBeforeToggle={(e) => {
            if (e.newState !== 'open' || !anchor.current) return;
            place(e.currentTarget, anchor.current);
            atOpen.current = value;
            setOpen(true);
          }}
          onToggle={(e) => {
            if (e.newState !== 'closed') return;
            setOpen(false);
            if (value && value !== atOpen.current) rememberColor(value);
          }}
          onKeyDown={(e) => {
            // Keys inside the picker belong to it (arrows, Delete, Escape), not to the editor's shortcuts.
            if (!e.ctrlKey && !e.metaKey) e.stopPropagation();
          }}
          className="m-0 w-60 overflow-y-auto rounded-xl border border-hairline bg-surface-container-lowest p-3 text-on-surface shadow-lg"
        >
          {open && value !== null && (
            <ColorPicker
              value={value}
              onChange={onChange}
              opacity={opacity}
              onOpacity={onOpacity}
              documentColors={documentColors}
              recent={recentColors}
            />
          )}
        </div>
      )}
    </div>
  );
}
