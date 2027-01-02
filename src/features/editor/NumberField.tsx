'use client';

import { useId, useRef, useState } from 'react';
import { ic_add, ic_remove } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { fmt } from '@/i18n/format';
import en from '@/i18n/messages/en/workspaces/editor';
import { useWorkspaceMessages } from '@/i18n/workspace';
import { cn } from '@/lib/utils/cn';

/** The number in a typed draft, or null while it is empty or incomplete ("", "-", "1e"). */
export function parseNumber(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (!t) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

export const roundTo = (v: number, decimals: number) => Number(v.toFixed(decimals));

/** Display text: at most `decimals` decimals, no trailing zeros (10.5 → "10.5", 11.955 → "11.96"). */
export const formatNumber = (v: number, decimals: number) =>
  Number.isFinite(v) ? String(roundTo(v, decimals)) : '';

const clampNumber = (v: number, min = -Infinity, max = Infinity) => Math.min(max, Math.max(min, v));

/** The next multiple of `step` above (dir 1) or below (dir -1) `v`: 11.955 → 12 → 12.5 for step 0.5. */
export function stepValue(v: number, dir: 1 | -1, step: number): number {
  const n = v / step;
  return (dir > 0 ? Math.floor(n + 1e-9) + 1 : Math.ceil(n - 1e-9) - 1) * step;
}

interface Limits {
  min?: number;
  max?: number;
  decimals: number;
}

/** What a draft applies while typing: an in-range number, rounded; otherwise null (wait for blur/Enter). */
export function liveValue(
  text: string,
  { min = -Infinity, max = Infinity, decimals }: Limits,
): number | null {
  const v = parseNumber(text);
  return v !== null && v >= min && v <= max ? roundTo(v, decimals) : null;
}

/** What a draft commits on blur/Enter: clamped and rounded; null discards it (empty or incomplete). */
export function committedValue(text: string, { min, max, decimals }: Limits): number | null {
  const v = parseNumber(text);
  return v === null ? null : roundTo(clampNumber(v, min, max), decimals);
}

/**
 * Number input that keeps the typed text as a local draft: an in-range value
 * applies while typing, anything else waits for blur or Enter and is then
 * clamped; Escape restores the value from before the edit. Arrow keys and the
 * optional [−]/[+] buttons step to the next multiple of `step` (Shift: ×10).
 * Typed values are rounded to `decimals`; values set elsewhere are never rounded.
 */
export function NumberField({
  label,
  value,
  onChange,
  suffix = 'pt',
  min,
  max,
  step = 1,
  decimals = step < 1 ? 3 : 1,
  stepper = false,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  decimals?: number;
  /** Show [−]/[+] buttons around the value. */
  stepper?: boolean;
}) {
  const t = useWorkspaceMessages('editor', en);
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const atFocus = useRef(value);
  const limits = { min, max, decimals };
  const emit = (v: number | null) => {
    if (v !== null && v !== value) onChange(v);
  };
  const commit = () => {
    if (draft !== null) emit(committedValue(draft, limits));
    setDraft(null);
  };
  const nudge = (dir: 1 | -1, big = false) => {
    const from = (draft === null ? null : parseNumber(draft)) ?? value;
    emit(roundTo(clampNumber(stepValue(from, dir, big ? step * 10 : step), min, max), decimals));
    setDraft(null);
  };
  const stepButton = (dir: 1 | -1) => (
    <button
      type="button"
      aria-label={fmt(dir > 0 ? t.numberField.increase : t.numberField.decrease, {
        label: label.toLowerCase(),
      })}
      onClick={() => nudge(dir)}
      onKeyDown={(e) => {
        // Enter/Space press the button; the editor's Enter shortcut must not start inline editing.
        if (e.key === 'Enter' || e.key === ' ') e.stopPropagation();
      }}
      className="flex h-8 w-5 shrink-0 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
    >
      <SvgIcon d={dir > 0 ? ic_add : ic_remove} size={16} />
    </button>
  );
  return (
    <div className="flex flex-col gap-0.5">
      <label htmlFor={id} className="text-[0.6875rem] font-medium text-on-surface-variant">
        {label}
      </label>
      <div
        className={cn(
          'flex items-center rounded-lg bg-surface-container-low focus-within:ring-2 focus-within:ring-primary-container',
          suffix && !stepper && 'pe-2',
        )}
      >
        {stepper && stepButton(-1)}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step="any"
          min={min}
          max={max}
          value={draft ?? formatNumber(value, decimals)}
          onFocus={() => {
            atFocus.current = value;
          }}
          onChange={(e) => {
            setDraft(e.target.value);
            emit(liveValue(e.target.value, limits));
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            else if (e.key === 'Escape') {
              setDraft(null);
              if (value !== atFocus.current) onChange(atFocus.current);
            } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              nudge(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey);
            }
          }}
          className={cn(
            'h-8 w-full min-w-0 [appearance:textfield] bg-transparent text-label-md text-on-surface outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
            stepper ? 'px-0.5 text-center' : 'px-2',
          )}
        />
        {suffix && (
          <span className={cn('text-[0.6875rem] text-on-surface-variant', stepper && 'pe-1')}>{suffix}</span>
        )}
        {stepper && stepButton(1)}
      </div>
    </div>
  );
}
