'use client';

import { useCallback, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

/**
 * Minimal pointer-based list reordering that works with mouse, touch and pen,
 * plus keyboard support (Arrow keys on the handle). No dependency.
 */
export function useSortable(count: number, move: (from: number, to: number) => void) {
  const itemEls = useRef<(HTMLElement | null)[]>([]);
  const dragging = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const itemRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      itemEls.current[index] = el;
    },
    [],
  );

  const handleProps = (index: number) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      dragging.current = index;
      setActiveIndex(index);
    },
    onPointerMove: (e: PointerEvent<HTMLElement>) => {
      const from = dragging.current;
      if (from === null) return;
      const { clientX: x, clientY: y } = e;
      let target = from;
      // Works for vertical lists and 2D grids: find the item under the pointer.
      itemEls.current.slice(0, count).forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (y > r.top && y < r.bottom && x > r.left && x < r.right) target = i;
      });
      if (target !== from) {
        move(from, target);
        dragging.current = target;
        setActiveIndex(target);
      }
    },
    onPointerUp: () => {
      dragging.current = null;
      setActiveIndex(null);
    },
    onPointerCancel: () => {
      dragging.current = null;
      setActiveIndex(null);
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const earlier = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
      const later = e.key === 'ArrowDown' || e.key === 'ArrowRight';
      if (earlier && index > 0) {
        e.preventDefault();
        move(index, index - 1);
        requestAnimationFrame(() =>
          (itemEls.current[index - 1]?.querySelector('[data-drag-handle]') as HTMLElement | null)?.focus(),
        );
      } else if (later && index < count - 1) {
        e.preventDefault();
        move(index, index + 1);
        requestAnimationFrame(() =>
          (itemEls.current[index + 1]?.querySelector('[data-drag-handle]') as HTMLElement | null)?.focus(),
        );
      }
    },
    'data-drag-handle': true,
    style: { touchAction: 'none' as const },
  });

  return { itemRef, handleProps, activeIndex };
}
