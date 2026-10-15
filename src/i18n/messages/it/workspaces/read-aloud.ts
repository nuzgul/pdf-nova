import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/read-aloud.ts). Missing or '' keys fall back to English. */
const readAloud: DeepPartial<WorkspaceMessages['read-aloud']> = {
  // Choose a PDF
  chooseFile: 'Scegli un PDF',
  voice: {
    // Voice and speed
    title: 'Voce e velocità',
    // This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.
    unsupported:
      'Questo browser non può leggere il testo ad alta voce. Prova con una versione recente di Chrome, Edge, Safari o Firefox.',
    // No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.
    noVoices:
      'Su questo dispositivo non è stata trovata nessuna voce di sintesi vocale. Installa una voce di sintesi vocale nelle impostazioni di sistema (oppure usa un browser che ne includa una), poi ricarica la pagina.',
    // Language
    language: 'Lingua',
    // Voice
    voice: 'Voce',
    // {name} ({lang})
    option: '{name} ({lang})',
    // {name} ({lang}) — online
    optionOnline: '{name} ({lang}) — online',
    // This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.
    onlineWarning:
      'Questa voce è fornita online dal tuo browser. Il testo di ogni frase potrebbe essere inviato al fornitore per essere pronunciato. Scegli una voce senza “online” per mantenerlo su questo dispositivo.',
    // Speed
    speed: 'Velocità',
    // {rate}×
    rate: '{rate}×',
  },
  // The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.
  note: 'Il testo viene preso dal PDF in ordine di lettura e pronunciato dalle voci integrate nel tuo browser e nel tuo dispositivo. PDF NOVA non carica il tuo documento. Le pagine scansionate non hanno testo: esegui prima {ocr}. Riprendendo dopo una pausa, la frase corrente ricomincia dall’inizio.',
  // OCR PDF
  noteOcr: 'OCR PDF',
  // Opening PDF…
  opening: 'Apertura del PDF in corso…',
  // Reading page {done} of {total}…
  progress: 'Lettura della pagina {done} di {total}…',
  // The text could not be extracted from this PDF.
  failed: 'Non è stato possibile estrarre il testo da questo PDF.',
  noText: {
    // No text found
    title: 'Nessun testo trovato',
    // This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.
    body: 'Questo PDF sembra una scansione: le sue pagine sono immagini, quindi non c’è nulla da leggere. Usa prima OCR PDF per riconoscere il testo.',
    // Go to OCR PDF
    link: 'Vai a OCR PDF',
  },
  reading: {
    // Reading
    title: 'Lettura',
    // Sentence {index} of {total}
    sentence: 'Frase {index} di {total}',
    // Playback
    playback: 'Riproduzione',
    // Previous sentence
    previousSentence: 'Frase precedente',
    // Next sentence
    nextSentence: 'Frase successiva',
    // Play
    play: 'Riproduci',
    // Pause
    pause: 'Pausa',
    // Resume
    resume: 'Riprendi',
    // Stop
    stop: 'Interrompi',
    // Previous page
    previousPage: 'Pagina precedente',
    // Next page
    nextPage: 'Pagina successiva',
    // Page {page} of {count}
    pageOf: 'Pagina {page} di {count}',
    // Text of page {page}
    textLabel: 'Testo della pagina {page}',
    sentences: {
      // one: {count} sentence on this page. Select a sentence to continue from there.
      one: '{count} frase in questa pagina. Seleziona una frase per continuare da lì.',
      // other: {count} sentences on this page. Select a sentence to continue from there.
      other: '{count} frasi in questa pagina. Seleziona una frase per continuare da lì.',
    },
    // The browser could not speak this text. Try another voice.
    speakFailed: 'Il browser non è riuscito a pronunciare questo testo. Prova con un’altra voce.',
  },
};

export default readAloud;
