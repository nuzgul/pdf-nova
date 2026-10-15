import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/read-aloud.ts). Missing or '' keys fall back to English. */
const readAloud: DeepPartial<WorkspaceMessages['read-aloud']> = {
  // Choose a PDF
  chooseFile: 'Choisir un PDF',
  voice: {
    // Voice and speed
    title: 'Voix et vitesse',
    // This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.
    unsupported:
      'Ce navigateur ne peut pas lire de texte à voix haute. Essayez une version récente de Chrome, Edge, Safari ou Firefox.',
    // No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.
    noVoices:
      'Aucune voix de synthèse vocale n’a été trouvée sur cet appareil. Installez une voix de synthèse vocale dans les paramètres de votre système (ou utilisez un navigateur qui en inclut une), puis rechargez cette page.',
    // Language
    language: 'Langue',
    // Voice
    voice: 'Voix',
    // {name} ({lang})
    option: '{name} ({lang})',
    // {name} ({lang}) — online
    optionOnline: '{name} ({lang}) — en ligne',
    // This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.
    onlineWarning:
      'Cette voix est fournie en ligne par votre navigateur. Le texte de chaque phrase peut être envoyé à son fournisseur pour être prononcé. Choisissez une voix sans la mention « en ligne » pour que le texte reste sur cet appareil.',
    // Speed
    speed: 'Vitesse',
    // {rate}×
    rate: '{rate}×',
  },
  // The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.
  note: 'Le texte est extrait du PDF dans l’ordre de lecture et prononcé par les voix intégrées à votre navigateur et à votre appareil. PDF NOVA ne téléverse pas votre document. Les pages numérisées ne contiennent pas de texte : lancez d’abord {ocr}. Reprendre après une pause recommence la phrase en cours.',
  // OCR PDF
  noteOcr: 'OCR PDF',
  // Opening PDF…
  opening: 'Ouverture du PDF…',
  // Reading page {done} of {total}…
  progress: 'Lecture de la page {done} sur {total}…',
  // The text could not be extracted from this PDF.
  failed: 'Le texte n’a pas pu être extrait de ce PDF.',
  noText: {
    // No text found
    title: 'Aucun texte trouvé',
    // This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.
    body: 'Ce PDF ressemble à un scan : ses pages sont des images, il n’y a donc rien à lire. Utilisez d’abord OCR PDF pour reconnaître le texte.',
    // Go to OCR PDF
    link: 'Aller à OCR PDF',
  },
  reading: {
    // Reading
    title: 'Lecture',
    // Sentence {index} of {total}
    sentence: 'Phrase {index} sur {total}',
    // Playback
    playback: 'Commandes de lecture',
    // Previous sentence
    previousSentence: 'Phrase précédente',
    // Next sentence
    nextSentence: 'Phrase suivante',
    // Play
    play: 'Lire',
    // Pause
    pause: 'Pause',
    // Resume
    resume: 'Reprendre',
    // Stop
    stop: 'Arrêter',
    // Previous page
    previousPage: 'Page précédente',
    // Next page
    nextPage: 'Page suivante',
    // Page {page} of {count}
    pageOf: 'Page {page} sur {count}',
    // Text of page {page}
    textLabel: 'Texte de la page {page}',
    sentences: {
      // one: {count} sentence on this page. Select a sentence to continue from there.
      one: '{count} phrase sur cette page. Sélectionnez une phrase pour reprendre à partir de celle-ci.',
      // other: {count} sentences on this page. Select a sentence to continue from there.
      other: '{count} phrases sur cette page. Sélectionnez une phrase pour reprendre à partir de celle-ci.',
    },
    // The browser could not speak this text. Try another voice.
    speakFailed: 'Le navigateur n’a pas pu prononcer ce texte. Essayez une autre voix.',
  },
};

export default readAloud;
