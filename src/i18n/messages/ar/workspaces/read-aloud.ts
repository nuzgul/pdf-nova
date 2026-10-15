import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/read-aloud.ts). Missing or '' keys fall back to English. */
const readAloud: DeepPartial<WorkspaceMessages['read-aloud']> = {
  // Choose a PDF
  chooseFile: '',
  voice: {
    // Voice and speed
    title: '',
    // This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.
    unsupported: '',
    // No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.
    noVoices: '',
    // Language
    language: '',
    // Voice
    voice: '',
    // {name} ({lang})
    option: '',
    // {name} ({lang}) — online
    optionOnline: '',
    // This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.
    onlineWarning: '',
    // Speed
    speed: '',
    // {rate}×
    rate: '',
  },
  // The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.
  note: '',
  // OCR PDF
  noteOcr: '',
  // Opening PDF…
  opening: '',
  // Reading page {done} of {total}…
  progress: '',
  // The text could not be extracted from this PDF.
  failed: '',
  noText: {
    // No text found
    title: '',
    // This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.
    body: '',
    // Go to OCR PDF
    link: '',
  },
  reading: {
    // Reading
    title: '',
    // Sentence {index} of {total}
    sentence: '',
    // Playback
    playback: '',
    // Previous sentence
    previousSentence: '',
    // Next sentence
    nextSentence: '',
    // Play
    play: '',
    // Pause
    pause: '',
    // Resume
    resume: '',
    // Stop
    stop: '',
    // Previous page
    previousPage: '',
    // Next page
    nextPage: '',
    // Page {page} of {count}
    pageOf: '',
    // Text of page {page}
    textLabel: '',
    sentences: {
      // zero: {count} sentences on this page. Select a sentence to continue from there.
      zero: '',
      // one: {count} sentence on this page. Select a sentence to continue from there.
      one: '',
      // two: {count} sentences on this page. Select a sentence to continue from there.
      two: '',
      // few: {count} sentences on this page. Select a sentence to continue from there.
      few: '',
      // many: {count} sentences on this page. Select a sentence to continue from there.
      many: '',
      // other: {count} sentences on this page. Select a sentence to continue from there.
      other: '',
    },
    // The browser could not speak this text. Try another voice.
    speakFailed: '',
  },
};

export default readAloud;
