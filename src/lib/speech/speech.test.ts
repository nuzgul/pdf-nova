import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SentencePlayer, type PlayerSnapshot } from './player';
import { chunkLong, MAX_UTTERANCE, pageSentences, readingPlan } from './sentences';

const line = (text: string, size = 10) => ({ text, size });

describe('sentences', () => {
  it('joins wrapped lines into sentences and closes up end-of-line hyphens', () => {
    expect(
      pageSentences(
        [
          line('The quick brown fox jumps over the lazy dog. It was an exam-'),
          line('ple of speed. Then it'),
          line('rested.'),
        ],
        10,
      ),
    ).toEqual([
      'The quick brown fox jumps over the lazy dog.',
      'It was an example of speed.',
      'Then it rested.',
    ]);
  });

  it('keeps a heading on its own so it is read as a unit, but not a wrapped body line', () => {
    expect(
      pageSentences([line('Chapter One', 20), line('It began on a Tuesday. Nobody'), line('noticed.')], 10),
    ).toEqual(['Chapter One', 'It began on a Tuesday.', 'Nobody noticed.']);
  });

  it('drops lone punctuation, keeps numbers, and reads each list item on its own', () => {
    expect(pageSentences([line('•'), line('42'), line('-')], 10)).toEqual(['42']);
    expect(pageSentences([line('Bring:'), line('• milk'), line('• two eggs, please')], 10)).toEqual([
      'Bring:',
      'milk',
      'two eggs, please',
    ]);
  });

  it('cuts very long sentences at a comma or space and never exceeds the limit', () => {
    const long = Array.from({ length: 90 }, (_, i) => `word${i}`).join(' ') + '.';
    const chunks = chunkLong(long);
    expect(chunks.length).toBeGreaterThan(1);
    expect(Math.max(...chunks.map((c) => c.length))).toBeLessThanOrEqual(MAX_UTTERANCE);
    expect(chunks.join(' ')).toBe(long);
    const withCommas = chunkLong(`${'alpha beta, '.repeat(30)}end.`);
    expect(withCommas[0].endsWith(',')).toBe(true);
  });

  it('builds a reading plan with the first sentence of every page', () => {
    const plan = readingPlan([
      { page: 1, lines: [line('One. Two.')] },
      { page: 2, lines: [] },
      { page: 3, lines: [line('Three.')] },
    ]);
    expect(plan.sentences).toEqual([
      { page: 1, text: 'One.' },
      { page: 1, text: 'Two.' },
      { page: 3, text: 'Three.' },
    ]);
    expect(plan.pageStart).toEqual([0, 2, 2]);
  });
});

/** Engine that records what was spoken and lets the test end or cancel utterances. */
function fakeEngine() {
  const spoken: { text: string; rate: number; voice: string | null }[] = [];
  const queue: SpeechSynthesisUtterance[] = [];
  let cancels = 0;
  return {
    spoken,
    get cancels() {
      return cancels;
    },
    engine: {
      speak: (u: SpeechSynthesisUtterance) => {
        spoken.push({ text: u.text, rate: u.rate, voice: u.voice?.voiceURI ?? null });
        queue.push(u);
      },
      cancel: () => {
        cancels++;
        // Browsers report a cancelled utterance as an error ("interrupted" / "canceled").
        const u = queue.pop();
        queue.length = 0;
        (u?.onerror as ((e: unknown) => void) | null)?.call(u, { error: 'interrupted' });
      },
    },
    /** The current utterance finishes normally. */
    finish: () => {
      const u = queue.pop();
      queue.length = 0;
      (u?.onend as (() => void) | null)?.call(u);
    },
    fail: (error: string) => {
      const u = queue.pop();
      (u?.onerror as ((e: unknown) => void) | null)?.call(u, { error });
    },
  };
}

const voice = (voiceURI: string) => ({ voiceURI, name: voiceURI, lang: 'en-US' }) as SpeechSynthesisVoice;

function setup(sentences: string[]) {
  const fake = fakeEngine();
  const changes: PlayerSnapshot[] = [];
  const player = new SentencePlayer(
    sentences,
    fake.engine,
    (text, rate, v) =>
      ({ text, rate, voice: v, onend: null, onerror: null }) as unknown as SpeechSynthesisUtterance,
    (s) => changes.push(s),
  );
  return { fake, player, changes };
}

describe('SentencePlayer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('reads one sentence at a time and moves on when each one ends', () => {
    const { fake, player, changes } = setup(['A.', 'B.', 'C.']);
    player.play();
    expect(fake.spoken.map((s) => s.text)).toEqual(['A.']);
    fake.finish();
    expect(fake.spoken.map((s) => s.text)).toEqual(['A.', 'B.']);
    expect(player.index).toBe(1);
    fake.finish();
    fake.finish();
    // Finished: back to idle at the start, nothing more is spoken.
    expect(fake.spoken).toHaveLength(3);
    expect(player.state).toBe('idle');
    expect(player.index).toBe(0);
    expect(changes.at(-1)).toEqual({ state: 'idle', index: 0 });
  });

  it('pauses on the current sentence and resumes by reading it again', () => {
    const { fake, player } = setup(['A.', 'B.', 'C.']);
    player.play();
    fake.finish();
    player.pause();
    expect(player.state).toBe('paused');
    expect(player.index).toBe(1);
    expect(fake.spoken).toHaveLength(2); // the cancel did not start anything new
    player.play();
    expect(fake.spoken.map((s) => s.text)).toEqual(['A.', 'B.', 'B.']);
    expect(player.state).toBe('playing');
  });

  it('skips forwards and backwards while reading, and ignores the cancelled utterance', () => {
    const { fake, player } = setup(['A.', 'B.', 'C.', 'D.']);
    player.play();
    player.next();
    player.next();
    vi.advanceTimersByTime(100);
    expect(fake.spoken.map((s) => s.text)).toEqual(['A.', 'C.']);
    expect(player.index).toBe(2);
    player.previous();
    vi.advanceTimersByTime(100);
    expect(fake.spoken.at(-1)?.text).toBe('B.');
    fake.finish();
    expect(fake.spoken.at(-1)?.text).toBe('C.');
    // Never past the ends.
    player.jump(99);
    expect(player.index).toBe(3);
    player.jump(-5);
    expect(player.index).toBe(0);
  });

  it('moves the position without speaking while it is not reading', () => {
    const { fake, player } = setup(['A.', 'B.', 'C.']);
    player.jump(2);
    expect(player.index).toBe(2);
    expect(fake.spoken).toHaveLength(0);
    player.play();
    expect(fake.spoken.map((s) => s.text)).toEqual(['C.']);
  });

  it('applies a new speed and voice at once, starting with the current sentence', () => {
    const { fake, player } = setup(['A.', 'B.']);
    player.play();
    fake.finish();
    player.configure({ rate: 1.5, voice: voice('fr-voice') });
    vi.advanceTimersByTime(100);
    expect(fake.spoken.at(-1)).toEqual({ text: 'B.', rate: 1.5, voice: 'fr-voice' });
    // Settings chosen while stopped apply to the next Play and cost no extra restart.
    const idle = setup(['X.']);
    idle.player.configure({ rate: 0.75 });
    idle.player.play();
    expect(idle.fake.spoken).toEqual([{ text: 'X.', rate: 0.75, voice: null }]);
  });

  it('stops without losing the place, and reports engine failures', () => {
    const { fake, player, changes } = setup(['A.', 'B.']);
    player.play();
    fake.finish();
    player.stop();
    expect(player.state).toBe('idle');
    expect(player.index).toBe(1);
    player.play();
    fake.fail('synthesis-failed');
    expect(player.state).toBe('idle');
    expect(changes.at(-1)?.error).toMatch(/another voice/);
  });

  it('does nothing without sentences, and dispose cancels speech', () => {
    const empty = setup([]);
    empty.player.play();
    expect(empty.fake.spoken).toHaveLength(0);
    const { fake, player } = setup(['A.']);
    player.play();
    const before = fake.cancels;
    player.dispose();
    expect(fake.cancels).toBeGreaterThan(before);
    expect(player.state).toBe('idle');
  });
});
