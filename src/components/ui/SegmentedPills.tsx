'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export interface PillOption<T extends string> {
  id: T;
  /** Visible text; leave out for an icon-only segment and give `name`. */
  label?: string;
  /** Accessible name of an icon-only segment (also its tooltip). */
  name?: string;
  icon?: ReactNode;
  /** A number worn by the segment (how many items it shows). */
  count?: number;
}

/**
 * A row of exclusive choices where one fill slides to the chosen segment (styles/shell.css `.seg`). The fill is
 * measured from the chosen button: placed at once on the first render and whenever the row is resized, slid
 * after a choice. Buttons with `aria-pressed`, so each segment is announced as on or off.
 */
export function SegmentedPills<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: PillOption<T>[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const slide = useRef(false);
  const [thumb, setThumb] = useState<{ x: number; w: number; slide: boolean } | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    // The observer also reports once when it starts: that places the fill (slid after a choice, at once
    // otherwise). Later reports are the row being resized or its fonts arriving: follow without sliding.
    const observer = new ResizeObserver(() => {
      const on = root.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (on) setThumb({ x: on.offsetLeft, w: on.offsetWidth, slide: slide.current });
      slide.current = false;
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div
      ref={rootRef}
      role="group"
      aria-label={label}
      className="seg"
      data-ready={thumb ? '' : undefined}
      data-slide={thumb?.slide ? '' : undefined}
    >
      <span
        aria-hidden="true"
        className="seg-thumb"
        style={thumb ? { width: thumb.w, transform: `translateX(${thumb.x}px)` } : undefined}
      />
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={value === option.id}
          aria-label={option.label ? undefined : option.name}
          title={option.label ? undefined : option.name}
          onClick={() => {
            if (option.id === value) return;
            slide.current = true;
            onChange(option.id);
          }}
          className={option.label ? 'seg-btn' : 'seg-btn seg-icon'}
        >
          {option.icon}
          {option.label}
          {option.count !== undefined && <span className="seg-count">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
