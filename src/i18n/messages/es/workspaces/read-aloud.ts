import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/read-aloud.ts). Missing or '' keys fall back to English. */
const readAloud: DeepPartial<WorkspaceMessages['read-aloud']> = {
  // Choose a PDF
  chooseFile: 'Elegir un PDF',
  voice: {
    // Voice and speed
    title: 'Voz y velocidad',
    // This browser cannot read text aloud. Try a current version of Chrome, Edge, Safari or Firefox.
    unsupported:
      'Este navegador no puede leer texto en voz alta. Pruebe con una versión actual de Chrome, Edge, Safari o Firefox.',
    // No speech voices were found on this device. Install a text-to-speech voice in your system settings (or use a browser that includes one), then reload this page.
    noVoices:
      'No se han encontrado voces de síntesis de voz en este dispositivo. Instale una voz de texto a voz en los ajustes de su sistema (o use un navegador que incluya una) y vuelva a cargar esta página.',
    // Language
    language: 'Idioma',
    // Voice
    voice: 'Voz',
    // {name} ({lang})
    option: '{name} ({lang})',
    // {name} ({lang}) — online
    optionOnline: '{name} ({lang}) — en línea',
    // This voice is provided online by your browser. The text of each sentence may be sent to its provider to be spoken. Pick a voice without “online” to keep it on this device.
    onlineWarning:
      'Esta voz la proporciona en línea su navegador. El texto de cada frase puede enviarse a su proveedor para que la pronuncie. Elija una voz sin «en línea» para mantenerlo en este dispositivo.',
    // Speed
    speed: 'Velocidad',
    // {rate}×
    rate: '{rate}×',
  },
  // The text is taken from the PDF in reading order and spoken by the voices built into your browser and device. PDF NOVA does not upload your document. Scanned pages have no text — run {ocr} first. Resuming after a pause starts the current sentence again.
  note: 'El texto se toma del PDF en orden de lectura y lo leen las voces integradas en su navegador y su dispositivo. PDF NOVA no sube su documento. Las páginas escaneadas no tienen texto: ejecute antes {ocr}. Al reanudar tras una pausa, se vuelve a empezar por la frase actual.',
  // OCR PDF
  noteOcr: 'OCR de PDF',
  // Opening PDF…
  opening: 'Abriendo el PDF…',
  // Reading page {done} of {total}…
  progress: 'Leyendo la página {done} de {total}…',
  // The text could not be extracted from this PDF.
  failed: 'No se ha podido extraer el texto de este PDF.',
  noText: {
    // No text found
    title: 'No se ha encontrado texto',
    // This PDF looks like a scan — its pages are images, so there is nothing to read. Use OCR PDF to recognise the text first.
    body: 'Este PDF parece un escaneo: sus páginas son imágenes, así que no hay nada que leer. Use OCR de PDF para reconocer antes el texto.',
    // Go to OCR PDF
    link: 'Ir a OCR de PDF',
  },
  reading: {
    // Reading
    title: 'Lectura',
    // Sentence {index} of {total}
    sentence: 'Frase {index} de {total}',
    // Playback
    playback: 'Reproducción',
    // Previous sentence
    previousSentence: 'Frase anterior',
    // Next sentence
    nextSentence: 'Frase siguiente',
    // Play
    play: 'Reproducir',
    // Pause
    pause: 'Pausar',
    // Resume
    resume: 'Reanudar',
    // Stop
    stop: 'Detener',
    // Previous page
    previousPage: 'Página anterior',
    // Next page
    nextPage: 'Página siguiente',
    // Page {page} of {count}
    pageOf: 'Página {page} de {count}',
    // Text of page {page}
    textLabel: 'Texto de la página {page}',
    sentences: {
      // one: {count} sentence on this page. Select a sentence to continue from there.
      one: '{count} frase en esta página. Seleccione una frase para continuar desde ahí.',
      // other: {count} sentences on this page. Select a sentence to continue from there.
      other: '{count} frases en esta página. Seleccione una frase para continuar desde ahí.',
    },
    // The browser could not speak this text. Try another voice.
    speakFailed: 'El navegador no ha podido leer este texto en voz alta. Pruebe con otra voz.',
  },
};

export default readAloud;
