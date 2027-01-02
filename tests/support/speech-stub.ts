/**
 * Real audio cannot be asserted, so e2e tests replace the browser's speech engine with a stub that records every
 * utterance (text, speed, voice, language) and lets the test decide when the current one "ends". The app code
 * under test is unchanged: it still builds SpeechSynthesisUtterance objects and calls speechSynthesis.speak() /
 * cancel() exactly as it would with a real engine. Use with `page.addInitScript(speechStub(voices))`.
 *
 * Test hooks on window: __spoken (what was spoken), __cancels (cancel() calls), __finish() (end the current one).
 */
export const speechStub = (voices: unknown[]) => `(() => {
  const voices = ${JSON.stringify(voices)};
  const spoken = [];
  let current = null;
  class Utterance {
    constructor(text) { this.text = text; this.rate = 1; this.voice = null; this.lang = ''; this.onend = null; this.onerror = null; }
  }
  const synth = new EventTarget();
  Object.assign(synth, {
    getVoices: () => voices,
    speak(u) { spoken.push({ text: u.text, rate: u.rate, voice: u.voice && u.voice.voiceURI, lang: u.lang }); current = u; },
    cancel() {
      const u = current; current = null; window.__cancels++;
      if (u && u.onerror) setTimeout(() => u.onerror({ error: 'interrupted' }), 0);
    },
  });
  window.__spoken = spoken;
  window.__cancels = 0;
  window.__finish = () => { const u = current; current = null; if (u && u.onend) u.onend({}); };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = Utterance;
})();`;

export const TEST_VOICES = [
  { name: 'Test English', lang: 'en-US', voiceURI: 'test-en', localService: true, default: true },
  { name: 'Online English', lang: 'en-GB', voiceURI: 'online-en', localService: false, default: false },
  { name: 'Voix Française', lang: 'fr-FR', voiceURI: 'test-fr', localService: true, default: false },
];
