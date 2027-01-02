import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/read-aloud.ts). Missing or '' keys fall back to English. */
const readAloud: DeepPartial<WorkspaceMessages['read-aloud']> = {
  // Choose a PDF
  chooseFile: 'PDF auswählen',
  voice: {
    // Voice and speed
    title: 'Stimme und Geschwindigkeit',
    // This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.
    unsupported:
      'Dieser Browser kann keinen Text vorlesen. Versuchen Sie eine aktuelle Version von Chrome, Edge, Safari oder Firefox.',
    // No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.
    noVoices:
      'Auf diesem Gerät wurden keine Sprachstimmen gefunden. Installieren Sie in Ihren Systemeinstellungen eine Text-to-Speech-Stimme (oder verwenden Sie einen Browser, der eine mitbringt) und laden Sie diese Seite anschließend neu.',
    // Language
    language: 'Sprache',
    // Voice
    voice: 'Stimme',
    // {name} ({lang})
    option: '{name} ({lang})',
    // {name} ({lang}) — online
    optionOnline: '{name} ({lang}) – online',
    // This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.
    onlineWarning:
      'Diese Stimme wird von Ihrem Browser online bereitgestellt. Der Text jedes Satzes kann zum Sprechen an deren Anbieter gesendet werden. Wählen Sie eine Stimme ohne „online“, damit er auf diesem Gerät bleibt.',
    // Speed
    speed: 'Geschwindigkeit',
    // {rate}×
    rate: '{rate}×',
  },
  // The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.
  note: 'Der Text wird in Lesereihenfolge aus dem PDF entnommen und von den in Ihren Browser und Ihr Gerät integrierten Stimmen gesprochen. PDF NOVA lädt Ihr Dokument nicht hoch. Gescannte Seiten haben keinen Text – führen Sie zuerst {ocr} aus. Beim Fortsetzen nach einer Pause beginnt der aktuelle Satz von vorn.',
  // OCR PDF
  noteOcr: 'OCR PDF',
  // Opening PDF…
  opening: 'PDF wird geöffnet …',
  // Reading page {done} of {total}…
  progress: 'Seite {done} von {total} wird gelesen …',
  // The text could not be extracted from this PDF.
  failed: 'Der Text konnte aus diesem PDF nicht extrahiert werden.',
  noText: {
    // No text found
    title: 'Kein Text gefunden',
    // This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.
    body: 'Dieses PDF sieht nach einem Scan aus – seine Seiten sind Bilder, daher gibt es nichts vorzulesen. Verwenden Sie zuerst OCR PDF, um den Text zu erkennen.',
    // Go to OCR PDF
    link: 'Zu OCR PDF wechseln',
  },
  reading: {
    // Reading
    title: 'Vorlesen',
    // Sentence {index} of {total}
    sentence: 'Satz {index} von {total}',
    // Playback
    playback: 'Wiedergabe',
    // Previous sentence
    previousSentence: 'Vorheriger Satz',
    // Next sentence
    nextSentence: 'Nächster Satz',
    // Play
    play: 'Abspielen',
    // Pause
    pause: 'Pause',
    // Resume
    resume: 'Fortsetzen',
    // Stop
    stop: 'Stopp',
    // Previous page
    previousPage: 'Vorherige Seite',
    // Next page
    nextPage: 'Nächste Seite',
    // Page {page} of {count}
    pageOf: 'Seite {page} von {count}',
    // Text of page {page}
    textLabel: 'Text von Seite {page}',
    sentences: {
      // one: {count} sentence on this page. Select a sentence to continue from there.
      one: '{count} Satz auf dieser Seite. Wählen Sie einen Satz aus, um von dort fortzufahren.',
      // other: {count} sentences on this page. Select a sentence to continue from there.
      other: '{count} Sätze auf dieser Seite. Wählen Sie einen Satz aus, um von dort fortzufahren.',
    },
    // The browser could not speak this text. Try another voice.
    speakFailed: 'Der Browser konnte diesen Text nicht sprechen. Versuchen Sie eine andere Stimme.',
  },
};

export default readAloud;
