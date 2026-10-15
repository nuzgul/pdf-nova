import type { Plural } from '@/i18n/format';

/**
 * Read PDF Aloud workspace (src/features/read-aloud). The tool name in links ("OCR PDF") should match the tool
 * name of the language (src/i18n/messages/<locale>/tools). Language names in the voice menu come from the
 * browser (Intl.DisplayNames); voice names are the system's.
 */
const readAloud = {
  chooseFile: 'Choose a PDF',

  /** Left panel. */
  voice: {
    title: 'Voice and speed',
    unsupported:
      'This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.',
    noVoices:
      'No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.',
    language: 'Language',
    voice: 'Voice',
    /** One voice in the menu. {name} is the system's name for the voice, {lang} its language code, e.g. "fr-FR". */
    option: '{name} ({lang})',
    /** Same for a voice provided online. */
    optionOnline: '{name} ({lang}) — online',
    onlineWarning:
      'This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.',
    /** Speed slider: label and aria-label. */
    speed: 'Speed',
    /** {rate} is the speed, e.g. "1.5". */
    rate: '{rate}×',
  },

  /** Note under the voice panel: {ocr} becomes a link labelled `noteOcr`. */
  note: 'The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.',
  noteOcr: 'OCR PDF',

  /** Opening the file. */
  opening: 'Opening PDF…',
  /** {done} and {total} are page numbers. */
  progress: 'Reading page {done} of {total}…',
  failed: 'The text could not be extracted from this PDF.',

  /** PDF without text. */
  noText: {
    title: 'No text found',
    body: 'This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.',
    link: 'Go to OCR PDF',
  },

  /** Player. */
  reading: {
    title: 'Reading',
    /** Badge. {index} is the sentence being read, {total} the number of sentences. */
    sentence: 'Sentence {index} of {total}',
    /** aria-label of the group of buttons. */
    playback: 'Playback',
    previousSentence: 'Previous sentence',
    nextSentence: 'Next sentence',
    play: 'Play',
    pause: 'Pause',
    resume: 'Resume',
    stop: 'Stop',
    previousPage: 'Previous page',
    nextPage: 'Next page',
    /** {page} is the page being read, {count} the number of pages. */
    pageOf: 'Page {page} of {count}',
    /** aria-label of the text. {page} is a page number. */
    textLabel: 'Text of page {page}',
    /** Under the text. {count} is the number of sentences on the page. */
    sentences: {
      one: '{count} sentence on this page. Select a sentence to continue from there.',
      other: '{count} sentences on this page. Select a sentence to continue from there.',
    } as Plural,
    /** The browser's speech engine failed. */
    speakFailed: 'The browser could not speak this text. Try another voice.',
  },
};

export default readAloud;
