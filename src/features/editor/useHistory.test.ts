import { describe, expect, it } from 'vitest';
import {
  historyReducer,
  initialHistory,
  MERGE_WINDOW_MS,
  sameValue,
  type HistoryAction,
  type HistoryState,
} from './useHistory';

interface Obj {
  id: string;
  size: number;
  color?: string;
}
type S = HistoryState<Obj[]>;

const run = (state: S, ...actions: HistoryAction<Obj[]>[]) => actions.reduce(historyReducer<Obj[]>, state);
/** The editor's update(): replace one object with a new copy carrying the patch. */
const patch =
  (p: Partial<Obj>) =>
  (list: Obj[]): Obj[] =>
    list.map((o) => (o.id === 'a' ? { ...o, ...p } : o));
const set = (p: Partial<Obj>, at: number, key?: string): HistoryAction<Obj[]> => ({
  type: 'set',
  next: patch(p),
  limit: 100,
  key,
  at,
});
const start = () => initialHistory<Obj[]>([{ id: 'a', size: 10 }]);
const sizes = (s: S) => [...s.past, s.present, ...s.future].map((l) => l[0].size);

describe('historyReducer', () => {
  it('records, undoes and redoes plain sets', () => {
    const s = run(start(), set({ size: 11 }, 0), set({ size: 12 }, 10));
    expect(s.past).toHaveLength(2);
    const undone = run(s, { type: 'undo' });
    expect(undone.present[0].size).toBe(11);
    expect(run(undone, { type: 'redo' }).present[0].size).toBe(12);
    expect(run(undone, set({ size: 20 }, 20)).future).toEqual([]);
  });

  it('records nothing when a change alters nothing', () => {
    const s0 = start();
    const s = run(s0, set({ size: 10 }, 0), set({ size: 10 }, 5, 'a:size'));
    expect(s).toBe(s0);
    // An already active option (new object, same fields) is also a no-op.
    expect(run(s0, { type: 'set', next: (l) => l.map((o) => ({ ...o })), limit: 100, at: 0 })).toBe(s0);
  });

  it('merges consecutive sets with the same key inside the window into one step', () => {
    const s = run(
      start(),
      set({ size: 11 }, 0, 'a:size'),
      set({ size: 11.5 }, 100, 'a:size'),
      set({ size: 12 }, 100 + MERGE_WINDOW_MS, 'a:size'),
    );
    expect(s.past).toHaveLength(1);
    expect(s.present[0].size).toBe(12);
    expect(run(s, { type: 'undo' }).present[0].size).toBe(10);
  });

  it('uses a sliding window and splits after a pause', () => {
    const typed = run(
      start(),
      set({ size: 1 }, 0, 'a:size'),
      set({ size: 2 }, 700, 'a:size'),
      set({ size: 3 }, 1400, 'a:size'),
    );
    expect(typed.past).toHaveLength(1);
    const paused = run(typed, set({ size: 4 }, 1400 + MERGE_WINDOW_MS + 1, 'a:size'));
    expect(sizes(paused)).toEqual([10, 3, 4]);
  });

  it('never merges different keys, unkeyed sets or sets after an undo', () => {
    expect(
      run(start(), set({ size: 11 }, 0, 'a:size'), set({ color: '#ff0000' }, 1, 'a:color')).past,
    ).toHaveLength(2);
    expect(run(start(), set({ size: 11 }, 0), set({ size: 12 }, 1)).past).toHaveLength(2);
    const s = run(start(), set({ size: 11 }, 0, 'a:size'), set({ size: 12 }, 1, 'a:size'), { type: 'undo' });
    const after = run(s, set({ size: 13 }, 2, 'a:size'));
    expect(sizes(after)).toEqual([10, 13]);
  });

  it('drops the step when a merged run returns to where it started', () => {
    const s0 = run(start(), set({ size: 9 }, 0));
    const s = run(s0, set({ size: 11 }, 10, 'a:size'), set({ size: 9 }, 20, 'a:size'));
    expect(s.past).toHaveLength(1);
    expect(s.present).toBe(s0.present);
  });

  it('does not merge into or across a gesture', () => {
    const s = run(
      start(),
      set({ size: 11 }, 0, 'a:size'),
      { type: 'preview', next: patch({ size: 30 }) },
      { type: 'commit', limit: 100 },
      set({ size: 12 }, 10, 'a:size'),
    );
    expect(sizes(s)).toEqual([10, 11, 30, 12]);
    // A set during a gesture records from where the gesture started.
    const mid = run(start(), { type: 'preview', next: patch({ size: 30 }) }, set({ size: 31 }, 0, 'a:size'));
    expect(sizes(mid)).toEqual([10, 31]);
    expect(mid.gesture).toBeNull();
  });

  it('cancels a gesture back to its start and commits nothing for an unchanged gesture', () => {
    const s0 = start();
    const cancelled = run(s0, { type: 'preview', next: patch({ size: 30 }) }, { type: 'cancel' });
    expect(cancelled.present).toBe(s0.present);
    expect(cancelled.past).toEqual([]);
    const still = run(s0, { type: 'preview', next: patch({ size: 10 }) }, { type: 'commit', limit: 100 });
    expect(still.past).toEqual([]);
    expect(still.present).toBe(s0.present);
    const moved = run(s0, { type: 'preview', next: patch({ size: 30 }) }, { type: 'commit', limit: 100 });
    expect(sizes(moved)).toEqual([10, 30]);
  });

  it('keeps typing when a drag started from the open text box is cancelled (ED-2)', () => {
    // Typing is a preview; PageStage commits it as the move handle (or a text run) is pressed.
    const typed = run(
      start(),
      { type: 'preview', next: patch({ color: 'typed' }) },
      { type: 'commit', limit: 100 },
    );
    const cancelled = run(typed, { type: 'preview', next: patch({ size: 40 }) }, { type: 'cancel' });
    expect(cancelled.present).toEqual([{ id: 'a', size: 10, color: 'typed' }]);
    expect(run(cancelled, { type: 'undo' }).present).toEqual([{ id: 'a', size: 10 }]);
  });

  it('keeps at most `limit` past steps', () => {
    let s = start();
    for (let i = 0; i < 5; i++) s = run(s, { type: 'set', next: patch({ size: 20 + i }), limit: 3, at: i });
    expect(s.past.map((l) => l[0].size)).toEqual([21, 22, 23]);
  });

  it('resets everything', () => {
    const s = run(start(), set({ size: 11 }, 0, 'a:size'), { type: 'reset', value: [] });
    expect(s).toEqual(initialHistory([]));
  });
});

describe('sameValue', () => {
  it('compares one level deep', () => {
    const font = { name: 'Inter' };
    expect(sameValue({ a: 1, f: font }, { a: 1, f: font })).toBe(true);
    expect(sameValue({ a: 1, f: font }, { a: 1, f: { name: 'Inter' } })).toBe(false);
    expect(sameValue({ a: 1, b: undefined }, { a: 1 })).toBe(true);
    expect(sameValue({ a: 1 }, { a: 1, b: 2 })).toBe(false);
    expect(sameValue([{ a: 1 }], [{ a: 1 }])).toBe(true);
    expect(sameValue([{ a: 1 }], [{ a: 1 }, { a: 1 }])).toBe(false);
    expect(sameValue([[1]], [[1]])).toBe(false);
    expect(sameValue(NaN, NaN)).toBe(true);
    expect(sameValue(null, {})).toBe(false);
  });
});
