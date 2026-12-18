/**
 * Reads a list of sentences with the browser's speech engine, one utterance at a time, so the page can
 * highlight the sentence being read and the reader can pause, skip or change speed between sentences.
 * Pure of React and of the DOM: it only needs a `speak`/`cancel` pair and an utterance factory, so
 * the unit tests drive it with a fake engine.
 *
 * Pause is cancel + remember: some browsers (Android Chrome, some desktop voices) do not support
 * pause/resume, so resuming starts the current sentence again.
 */
export type PlayerState = 'idle' | 'playing' | 'paused';

export interface SpeechEngine {
  speak(utterance: SpeechSynthesisUtterance): void;
  cancel(): void;
}

export interface PlayerSnapshot {
  state: PlayerState;
  /** Sentence being read (or that reading continues from). */
  index: number;
  /** Set when the engine reported a failure; reading has stopped. */
  error?: string;
}

/** Milliseconds between cancelling one utterance and speaking the next; Chrome drops an immediate speak(). */
const RESTART_DELAY = 40;

export class SentencePlayer {
  state: PlayerState = 'idle';
  index = 0;
  rate = 1;
  voice: SpeechSynthesisVoice | null = null;
  /** Invalidates events of utterances that were cancelled or replaced. */
  private token = 0;
  /** Keeps the active utterance referenced: Chrome may otherwise drop its end event. */
  private current: SpeechSynthesisUtterance | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;

  constructor(
    readonly sentences: readonly string[],
    private readonly engine: SpeechEngine,
    private readonly createUtterance: (
      text: string,
      rate: number,
      voice: SpeechSynthesisVoice | null,
    ) => SpeechSynthesisUtterance,
    private readonly onChange: (snapshot: PlayerSnapshot) => void,
  ) {}

  private emit(error?: string) {
    this.onChange({ state: this.state, index: this.index, ...(error ? { error } : {}) });
  }

  private clearTimer() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }

  /** Speak the sentence at `index`; when it ends, continue with the next one. */
  private speakCurrent() {
    const token = ++this.token;
    const text = this.sentences[this.index];
    if (text === undefined) {
      this.finish();
      return;
    }
    const utterance = this.createUtterance(text, this.rate, this.voice);
    utterance.onend = () => {
      if (token !== this.token) return;
      this.index++;
      if (this.index >= this.sentences.length) this.finish();
      else {
        this.emit();
        this.speakCurrent();
      }
    };
    utterance.onerror = (event) => {
      if (token !== this.token) return;
      // Cancelling (pause, skip, a new voice) is reported as an error by some browsers: that is our doing.
      if (event.error === 'canceled' || event.error === 'interrupted') return;
      this.halt('idle');
      this.emit('The browser could not speak this text. Try another voice.');
    };
    this.current = utterance;
    try {
      this.engine.speak(utterance);
    } catch {
      this.halt('idle');
      this.emit('The browser could not speak this text. Try another voice.');
    }
  }

  private finish() {
    this.halt('idle');
    this.index = 0;
    this.emit();
  }

  private halt(state: PlayerState) {
    this.clearTimer();
    this.token++;
    this.current = null;
    this.engine.cancel();
    this.state = state;
  }

  /** Cancel what is being said and start the sentence at `index` again after a short pause. */
  private restart() {
    this.clearTimer();
    this.token++;
    this.engine.cancel();
    const token = this.token;
    this.timer = setTimeout(() => {
      this.timer = null;
      if (token === this.token && this.state === 'playing') this.speakCurrent();
    }, RESTART_DELAY);
  }

  play() {
    if (!this.sentences.length) return;
    if (this.state === 'playing') return;
    if (this.index >= this.sentences.length) this.index = 0;
    this.state = 'playing';
    this.emit();
    this.speakCurrent();
  }

  pause() {
    if (this.state !== 'playing') return;
    this.halt('paused');
    this.emit();
  }

  /** Stop reading. The position is kept so the next Play starts there. */
  stop() {
    if (this.state === 'idle') return;
    this.halt('idle');
    this.emit();
  }

  /** Move to a sentence; keeps reading from there when it was reading. */
  jump(index: number) {
    if (!this.sentences.length) return;
    this.index = Math.min(this.sentences.length - 1, Math.max(0, index));
    this.emit();
    if (this.state === 'playing') this.restart();
  }

  next() {
    this.jump(this.index + 1);
  }

  previous() {
    this.jump(this.index - 1);
  }

  /** Change speed and/or voice; takes effect at once by re-reading the current sentence. */
  configure(settings: { rate?: number; voice?: SpeechSynthesisVoice | null }) {
    const changed =
      (settings.rate !== undefined && settings.rate !== this.rate) ||
      (settings.voice !== undefined && settings.voice?.voiceURI !== this.voice?.voiceURI);
    if (settings.rate !== undefined) this.rate = settings.rate;
    if (settings.voice !== undefined) this.voice = settings.voice;
    if (changed && this.state === 'playing') this.restart();
  }

  /** Stop and release the engine (leaving the page). */
  dispose() {
    if (this.state !== 'idle' || this.timer) this.halt('idle');
  }
}
