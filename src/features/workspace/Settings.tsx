'use client';

import { useId, type ReactNode } from 'react';
import { ic_expand_more } from '@/components/icons/paths';
import { SvgIcon } from '@/components/icons/SvgIcon';
import { cn } from '@/lib/utils/cn';

/** Checkbox with title + description (Stitch "Assembly Settings" rows). */
export function CheckboxSetting({
  checked,
  onChange,
  title,
  description,
  disabled,
  badge,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  disabled?: boolean;
  badge?: ReactNode;
}) {
  return (
    <label
      className={cn('flex cursor-pointer items-start gap-1.5', disabled && 'cursor-not-allowed opacity-60')}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-4 w-4 shrink-0 rounded accent-primary"
      />
      <span className="flex flex-col">
        <span className="flex items-center gap-1.5 text-label-md font-medium text-on-surface">
          {title}
          {badge}
        </span>
        {description && <span className="text-body-sm text-on-surface-variant">{description}</span>}
      </span>
    </label>
  );
}

/** Styled native <select> (accessible, mobile-friendly). */
export function SelectSetting<T extends string>({
  label,
  value,
  onChange,
  options,
  disabled,
}: {
  label: ReactNode;
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: string }[];
  disabled?: boolean;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value as T)}
          className="w-full appearance-none rounded-lg bg-surface-container-low px-2 py-2 pr-8 text-label-md text-on-surface focus:bg-surface-container focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-container disabled:opacity-60"
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <SvgIcon
          d={ic_expand_more}
          size={16}
          className="pointer-events-none absolute top-2.5 right-2 text-on-surface-variant"
        />
      </div>
    </div>
  );
}

/** Labelled text/number input. */
export function TextSetting({
  label,
  value,
  onChange,
  placeholder,
  suffix,
  type = 'text',
  min,
  max,
  step,
  error,
  hint,
}: {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  suffix?: string;
  type?: 'text' | 'number';
  min?: number;
  max?: number;
  step?: number;
  error?: string | null;
  hint?: ReactNode;
}) {
  const id = useId();
  const errId = `${id}-err`;
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-label-md font-medium text-on-surface">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={type}
          inputMode={type === 'number' ? 'decimal' : undefined}
          value={value}
          min={min}
          max={max}
          step={step}
          placeholder={placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={cn(
            'h-10 w-full rounded-lg bg-surface-container-low px-3 text-label-md text-on-surface transition-all outline-none placeholder:text-on-surface-variant focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary-container/40',
            suffix && 'pr-10',
            error && 'ring-2 ring-error/60',
          )}
        />
        {suffix && (
          <span className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-label-sm text-on-surface-variant">
            {suffix}
          </span>
        )}
      </div>
      {error ? (
        <p id={errId} className="text-body-sm text-error">
          {error}
        </p>
      ) : (
        hint && <p className="text-body-sm text-on-surface-variant">{hint}</p>
      )}
    </div>
  );
}

/** Two-to-four option segmented control (Stitch "Sequential | Duplex Interleave"). */
export function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (value: T) => void;
  options: { value: T; label: ReactNode; disabled?: boolean }[];
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex items-center gap-1 rounded-lg bg-surface-container-low p-1"
    >
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          disabled={o.disabled}
          onClick={() => onChange(o.value)}
          className={cn(
            'flex items-center gap-1 rounded px-2.5 py-1 text-label-sm transition-colors disabled:cursor-not-allowed disabled:opacity-60',
            value === o.value
              ? 'bg-primary font-semibold text-on-primary shadow-sm'
              : 'font-medium text-on-surface-variant hover:text-on-surface',
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
