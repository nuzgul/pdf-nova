'use client';

import { useCallback, useMemo, useReducer } from 'react';

type Updater<T> = T | ((current: T) => T);

/** Consecutive `set`s with the same merge key within this many ms become one undo step. */
export const MERGE_WINDOW_MS = 800;

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  /** Value when the current gesture (drag/resize) started; null when idle. */
  gesture: T | null;
  /** Merge key and time of the last `set`, while further changes may join its step. */
  merge: { key: string; at: number } | null;
}

export type HistoryAction<T> =
  | { type: 'set'; next: Updater<T>; limit: number; key?: string; at: number }
  | { type: 'preview'; next: Updater<T> }
  | { type: 'commit'; limit: number }
  | { type: 'cancel' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; value: T };

const apply = <T>(next: Updater<T>, current: T): T =>
  typeof next === 'function' ? (next as (c: T) => T)(current) : next;

function sameFields(a: unknown, b: unknown): boolean {
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) || Array.isArray(b))
    return false;
  const x = a as Record<string, unknown>;
  const y = b as Record<string, unknown>;
  for (const k in x) if (!Object.is(x[k], y[k])) return false;
  for (const k in y) if (!(k in x) && y[k] !== undefined) return false;
  return true;
}

/**
 * True when `a` and `b` hold the same data one level deep: identical, objects
 * with identical fields, or arrays whose items are identical or have identical
 * fields. A change that produces such a value is a no-op and records nothing.
 */
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((x, i) => Object.is(x, b[i]) || sameFields(x, b[i]));
  return sameFields(a, b);
}

export const initialHistory = <T>(present: T): HistoryState<T> => ({
  past: [],
  present,
  future: [],
  gesture: null,
  merge: null,
});

export function historyReducer<T>(state: HistoryState<T>, action: HistoryAction<T>): HistoryState<T> {
  switch (action.type) {
    case 'set': {
      const value = apply(action.next, state.present);
      if (sameValue(value, state.present)) return state;
      const m = state.merge;
      const joins =
        action.key !== undefined &&
        m?.key === action.key &&
        action.at - m.at <= MERGE_WINDOW_MS &&
        state.gesture === null &&
        state.past.length > 0;
      if (joins) {
        const base = state.past.at(-1)!;
        // The run is back where it started (e.g. Escape in a field): drop its step.
        if (sameValue(value, base))
          return { past: state.past.slice(0, -1), present: base, future: [], gesture: null, merge: null };
        return { ...state, present: value, future: [], merge: { key: action.key!, at: action.at } };
      }
      return {
        past: [...state.past, state.gesture ?? state.present].slice(-action.limit),
        present: value,
        future: [],
        gesture: null,
        merge: action.key === undefined ? null : { key: action.key, at: action.at },
      };
    }
    case 'preview': {
      const value = apply(action.next, state.present);
      return { ...state, present: value, gesture: state.gesture ?? state.present, merge: null };
    }
    case 'commit': {
      if (state.gesture === null) return state;
      // A gesture that changed nothing keeps the original value and records no step.
      if (sameValue(state.gesture, state.present))
        return { ...state, present: state.gesture, gesture: null, merge: null };
      return {
        past: [...state.past, state.gesture].slice(-action.limit),
        present: state.present,
        future: [],
        gesture: null,
        merge: null,
      };
    }
    case 'cancel':
      return state.gesture === null
        ? state
        : { ...state, present: state.gesture, gesture: null, merge: null };
    case 'undo': {
      const prev = state.past.at(-1);
      if (prev === undefined) return state;
      return {
        past: state.past.slice(0, -1),
        present: prev,
        future: [state.present, ...state.future],
        gesture: null,
        merge: null,
      };
    }
    case 'redo': {
      const [next, ...rest] = state.future;
      if (next === undefined) return state;
      return {
        past: [...state.past, state.present],
        present: next,
        future: rest,
        gesture: null,
        merge: null,
      };
    }
    case 'reset':
      return initialHistory(action.value);
  }
}

/**
 * Undo/redo for a value. `set` records a history step; `preview` changes the
 * value without recording (e.g. while dragging) and `commit` records one step
 * from where the gesture started. `set(next, mergeKey)` joins the previous step
 * when it had the same key less than MERGE_WINDOW_MS ago (typing in a field,
 * dragging a colour), and changes that alter nothing are not recorded.
 */
export function useHistory<T>(initial: T, limit = 100) {
  const [state, dispatch] = useReducer(historyReducer<T>, initial, initialHistory);
  const set = useCallback(
    (next: Updater<T>, mergeKey?: string) =>
      dispatch({ type: 'set', next, limit, key: mergeKey, at: performance.now() }),
    [limit],
  );
  const preview = useCallback((next: Updater<T>) => dispatch({ type: 'preview', next }), []);
  const commit = useCallback(() => dispatch({ type: 'commit', limit }), [limit]);
  const cancel = useCallback(() => dispatch({ type: 'cancel' }), []);
  const undo = useCallback(() => dispatch({ type: 'undo' }), []);
  const redo = useCallback(() => dispatch({ type: 'redo' }), []);
  const reset = useCallback((value: T) => dispatch({ type: 'reset', value }), []);
  return useMemo(
    () => ({
      value: state.present,
      set,
      preview,
      commit,
      cancel,
      undo,
      redo,
      reset,
      canUndo: state.past.length > 0,
      canRedo: state.future.length > 0,
    }),
    [state, set, preview, commit, cancel, undo, redo, reset],
  );
}
