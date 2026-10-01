'use client';

import { useCallback, useMemo, useReducer } from 'react';

type Updater<T> = T | ((current: T) => T);

interface State<T> {
  past: T[];
  present: T;
  future: T[];
  /** Value when the current gesture (drag/resize) started; null when idle. */
  gesture: T | null;
}

type Action<T> =
  | { type: 'set'; next: Updater<T>; limit: number }
  | { type: 'preview'; next: Updater<T> }
  | { type: 'commit'; limit: number }
  | { type: 'cancel' }
  | { type: 'undo' }
  | { type: 'redo' }
  | { type: 'reset'; value: T };

const apply = <T>(next: Updater<T>, current: T): T =>
  typeof next === 'function' ? (next as (c: T) => T)(current) : next;

function reducer<T>(state: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'set': {
      const value = apply(action.next, state.present);
      if (value === state.present) return state;
      const before = state.gesture ?? state.present;
      return {
        past: [...state.past, before].slice(-action.limit),
        present: value,
        future: [],
        gesture: null,
      };
    }
    case 'preview': {
      const value = apply(action.next, state.present);
      return { ...state, present: value, gesture: state.gesture ?? state.present };
    }
    case 'commit': {
      if (state.gesture === null) return state;
      if (state.gesture === state.present) return { ...state, gesture: null };
      return {
        past: [...state.past, state.gesture].slice(-action.limit),
        present: state.present,
        future: [],
        gesture: null,
      };
    }
    case 'cancel':
      return state.gesture === null ? state : { ...state, present: state.gesture, gesture: null };
    case 'undo': {
      const prev = state.past.at(-1);
      if (prev === undefined) return state;
      return {
        past: state.past.slice(0, -1),
        present: prev,
        future: [state.present, ...state.future],
        gesture: null,
      };
    }
    case 'redo': {
      const [next, ...rest] = state.future;
      if (next === undefined) return state;
      return { past: [...state.past, state.present], present: next, future: rest, gesture: null };
    }
    case 'reset':
      return { past: [], present: action.value, future: [], gesture: null };
  }
}

/**
 * Undo/redo for a value. `set` records a history step; `preview` changes the
 * value without recording (e.g. while dragging) and `commit` records one step
 * from where the gesture started.
 */
export function useHistory<T>(initial: T, limit = 100) {
  const [state, dispatch] = useReducer(reducer<T>, { past: [], present: initial, future: [], gesture: null });
  const set = useCallback((next: Updater<T>) => dispatch({ type: 'set', next, limit }), [limit]);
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
