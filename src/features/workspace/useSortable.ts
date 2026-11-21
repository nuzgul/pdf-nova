'use client';

import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { flushSync } from 'react-dom';

/** motion.reorderShift: neighbours slide to their new place, and a released item settles into its slot. */
const SHIFT_MS = 200;
const EASE = 'cubic-bezier(0.2, 0, 0, 1)';

type Slot = { x: number; y: number; w: number; h: number };
type Drag = {
  el: HTMLElement;
  index: number;
  pointerId: number;
  /** Pointer position minus the item's visual offset at pick-up: the item keeps the grab point under the finger. */
  startX: number;
  startY: number;
  origin: Slot;
  x: number;
  y: number;
  tx: number;
  ty: number;
  frame: number;
};

/** Layout box of an item, ignoring transforms and running animations (offset* skips them). */
function slotOf(el: HTMLElement): Slot {
  const parent = el.offsetParent as HTMLElement | null;
  const base = parent?.getBoundingClientRect();
  return {
    x: (base?.left ?? 0) + (parent?.clientLeft ?? 0) + el.offsetLeft,
    y: (base?.top ?? 0) + (parent?.clientTop ?? 0) + el.offsetTop,
    w: el.offsetWidth,
    h: el.offsetHeight,
  };
}

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Pointer-based list reordering for mouse, touch and pen, plus keyboard support (Arrow keys on the handle).
 * No dependency. The picked-up item follows the pointer 1:1 from the point where it was grabbed; the others
 * slide to their new places (FLIP), and on release the item settles into its slot from where it was let go.
 * A settling item can be grabbed again mid-flight. Under reduced motion items change place at once.
 */
export function useSortable(count: number, move: (from: number, to: number) => void) {
  const itemEls = useRef<(HTMLElement | null)[]>([]);
  const drag = useRef<Drag | null>(null);
  const latest = useRef({ count, move });
  const stopDrag = useRef<(() => void) | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    latest.current = { count, move };
  });
  useEffect(() => () => stopDrag.current?.(), []);

  const itemRef = useCallback(
    (index: number) => (el: HTMLElement | null) => {
      itemEls.current[index] = el;
    },
    [],
  );

  /** Reorder, then slide every item except `skip` from where it was drawn to its new place. */
  const reorder = useCallback((from: number, to: number, skip?: HTMLElement) => {
    const items = () =>
      itemEls.current.slice(0, latest.current.count).filter((el): el is HTMLElement => !!el);
    const first = new Map(items().map((el) => [el, el.getBoundingClientRect()]));
    flushSync(() => latest.current.move(from, to));
    if (reducedMotion()) return;
    const moved = items().filter((el) => el !== skip && first.has(el));
    // Writes, then one read pass, then writes: one layout for the whole list.
    for (const el of moved) for (const a of el.getAnimations()) if (a.id === 'reorder') a.cancel();
    const last = moved.map((el) => el.getBoundingClientRect());
    moved.forEach((el, i) => {
      const before = first.get(el)!;
      const dx = before.left - last[i].left;
      const dy = before.top - last[i].top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      el.animate([{ translate: `${dx}px ${dy}px` }, { translate: '0 0' }], {
        duration: SHIFT_MS,
        easing: EASE,
        id: 'reorder',
      });
    });
  }, []);

  const frame = useCallback(() => {
    const d = drag.current;
    if (!d) return;
    d.frame = 0;
    // The item under the pointer, judged by layout boxes so sliding neighbours cannot flip the order back.
    let target = d.index;
    itemEls.current.slice(0, latest.current.count).forEach((el, i) => {
      if (!el || el === d.el) return;
      const s = slotOf(el);
      if (d.x > s.x && d.x < s.x + s.w && d.y > s.y && d.y < s.y + s.h) target = i;
    });
    if (target !== d.index) {
      reorder(d.index, target, d.el);
      d.index = target;
      setActiveIndex(target);
    }
    const s = slotOf(d.el);
    d.tx = d.x - d.startX - (s.x - d.origin.x);
    d.ty = d.y - d.startY - (s.y - d.origin.y);
    d.el.style.translate = `${d.tx}px ${d.ty}px`;
  }, [reorder]);

  const handleProps = (index: number) => ({
    onPointerDown: (e: PointerEvent<HTMLElement>) => {
      if (e.button !== 0 || drag.current) return;
      const el = itemEls.current[index];
      if (!el) return;
      // Grabbed while still settling: start from where it is drawn, not from its slot.
      const origin = slotOf(el);
      const drawn = el.getBoundingClientRect();
      const ox = drawn.left + (drawn.width - origin.w) / 2 - origin.x;
      const oy = drawn.top + (drawn.height - origin.h) / 2 - origin.y;
      for (const a of el.getAnimations()) if (a.id === 'reorder' || a.id === 'settle') a.cancel();
      e.currentTarget.setPointerCapture(e.pointerId);
      el.style.translate = `${ox}px ${oy}px`;
      el.style.zIndex = '10';
      if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
      // The item's own transitions must not smooth the follow (it would trail the pointer).
      el.style.transitionProperty = 'scale, box-shadow';
      drag.current = {
        el,
        index,
        pointerId: e.pointerId,
        startX: e.clientX - ox,
        startY: e.clientY - oy,
        origin,
        x: e.clientX,
        y: e.clientY,
        tx: ox,
        ty: oy,
        frame: 0,
      };
      setActiveIndex(index);

      // Window listeners: reordering moves the item's node, which can drop pointer capture.
      const onMove = (ev: globalThis.PointerEvent) => {
        const d = drag.current;
        if (!d || ev.pointerId !== d.pointerId) return;
        d.x = ev.clientX;
        d.y = ev.clientY;
        if (!d.frame) d.frame = requestAnimationFrame(frame);
      };
      const onEnd = (ev: globalThis.PointerEvent) => {
        const d = drag.current;
        if (!d || ev.pointerId !== d.pointerId) return;
        stop();
      };
      const stop = () => {
        removeEventListener('pointermove', onMove);
        removeEventListener('pointerup', onEnd);
        removeEventListener('pointercancel', onEnd);
        stopDrag.current = null;
        const d = drag.current;
        drag.current = null;
        setActiveIndex(null);
        if (!d) return;
        if (d.frame) cancelAnimationFrame(d.frame);
        const { el: item, tx, ty } = d;
        item.style.translate = '';
        const done = () => {
          item.style.zIndex = '';
          item.style.transitionProperty = '';
        };
        if (reducedMotion() || (Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5)) return done();
        // Lands in its slot from where it was let go.
        const settle = item.animate([{ translate: `${tx}px ${ty}px` }, { translate: '0 0' }], {
          duration: SHIFT_MS,
          easing: EASE,
          id: 'settle',
        });
        settle.onfinish = done;
        settle.oncancel = () => {
          if (!drag.current) done();
        };
      };
      addEventListener('pointermove', onMove);
      addEventListener('pointerup', onEnd);
      addEventListener('pointercancel', onEnd);
      stopDrag.current = stop;
    },
    onKeyDown: (e: KeyboardEvent<HTMLElement>) => {
      const earlier = e.key === 'ArrowUp' || e.key === 'ArrowLeft';
      const later = e.key === 'ArrowDown' || e.key === 'ArrowRight';
      const to = earlier ? index - 1 : later ? index + 1 : -1;
      if (to < 0 || to >= count || (!earlier && !later)) return;
      e.preventDefault();
      reorder(index, to);
      requestAnimationFrame(() =>
        (itemEls.current[to]?.querySelector('[data-drag-handle]') as HTMLElement | null)?.focus(),
      );
    },
    'data-drag-handle': true,
    style: { touchAction: 'none' as const },
  });

  return { itemRef, handleProps, activeIndex };
}
