/**
 * Server-side OCR and Repair (src/features/cloud/CloudProcessWorkspace.tsx). The file is uploaded to our server:
 * the upload notice and the checksum note are in the shared `cloud-shared` namespace.
 */
const cloudProcess = {
  /** Panel under the file picker once a PDF is chosen. */
  source: {
    title: 'Source PDF',
    choose: 'Choose a PDF',
  },

  /** OCR (Recognize text). */
  ocr: {
    /** Main button. */
    run: 'Recognize Text & Download',
    /** Progress message. */
    step: 'Recognizing text…',
    options: 'Options',
    /** Group label of the language buttons; at most three can be selected. */
    languages: 'Document languages (up to 3)',
    skipText: 'Skip pages that already have text',
    skipTextHint: 'Only scanned pages are recognized; digital text is left untouched.',
  },

  /** Repair. */
  repair: {
    /** Main button. */
    run: 'Repair & Download',
    /** Progress message. */
    step: 'Rebuilding the file…',
  },

  /** Names of the recognition languages (buttons), by Tesseract code. */
  languages: {
    eng: 'English',
    deu: 'German',
    fra: 'French',
    spa: 'Spanish',
    ita: 'Italian',
    por: 'Portuguese',
    nld: 'Dutch',
    pol: 'Polish',
    tur: 'Turkish',
    rus: 'Russian',
    ukr: 'Ukrainian',
    ara: 'Arabic',
    hin: 'Hindi',
    jpn: 'Japanese',
    kor: 'Korean',
    chi_sim: 'Chinese (Simplified)',
  },
};

export default cloudProcess;
