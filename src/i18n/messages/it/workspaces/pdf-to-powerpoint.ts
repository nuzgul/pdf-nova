import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-powerpoint.ts). Missing or '' keys fall back to English. */
const pdfToPowerpoint: DeepPartial<WorkspaceMessages['pdf-to-powerpoint']> = {
  // Convert {pages} to PowerPoint
  convert: 'Converti {pages} in PowerPoint',
  settings: {
    // Slides
    slides: 'Diapositive',
    // Slide content
    content: 'Contenuto delle diapositive',
    // Editable text
    editable: 'Testo modificabile',
    // Exact look
    exact: 'Aspetto identico',
    // Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.
    editableHint:
      'Il testo diventa caselle di testo modificabili, con dimensione, peso e colore originali. Immagini, forme e sfondi restano come un’unica immagine dietro il testo.',
    // Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.
    exactHint:
      'Ogni pagina diventa un’immagine nella rispettiva diapositiva. Ha esattamente l’aspetto del PDF, ma il testo non è modificabile.',
    // Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.
    info: 'Le diapositive hanno le dimensioni della prima pagina. I font incorporati nel PDF vengono sostituiti dal font più simile installato con PowerPoint, quindi la larghezza delle righe può differire leggermente. Grafici e tabelle non vengono ricostruiti come oggetti PowerPoint. Le pagine scansionate richiedono {ocr} prima di poterne modificare il testo.',
  },
  errors: {
    // The presentation could not be verified, so it was not saved.
    outputInvalid: 'Non è stato possibile verificare la presentazione, quindi non è stata salvata.',
  },
  steps: {
    // Building slide {slide} of {total}…
    building: 'Creazione della diapositiva {slide} di {total}…',
  },
  result: {
    // {slides} • {textBoxes}
    detail: '{slides} • {textBoxes}',
    slides: {
      // one: {count} slide
      one: '{count} diapositiva',
      // other: {count} slides
      other: '{count} diapositive',
    },
    textBoxes: {
      // one: {count} text box
      one: '{count} casella di testo',
      // other: {count} text boxes
      other: '{count} caselle di testo',
    },
    imageOnly: {
      // one: Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.
      one: 'La pagina {pages} non conteneva testo modificabile ed è stata mantenuta come immagine. Per le scansioni, esegui prima {ocr}.',
      // other: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      other:
        'Le pagine {pages} non contenevano testo modificabile e sono state mantenute come immagini. Per le scansioni, esegui prima {ocr}.',
    },
  },
  outline: {
    // Slide outline
    title: 'Struttura delle diapositive',
    // {width} × {height} slides
    size: 'Diapositive {width} × {height}',
    // Slide {slide}
    slide: 'Diapositiva {slide}',
    // Picture only
    pictureOnly: 'Solo immagine',
    // Converted by the server; open the presentation to review it.
    server: 'Convertita dal server; apri la presentazione per controllarla.',
    // Every slide is a picture of its page.
    exactDone: 'Ogni diapositiva è un’immagine della rispettiva pagina.',
    // After conversion, the text boxes on the first slides are listed here so you can check them.
    empty:
      'Dopo la conversione, qui vengono elencate le caselle di testo delle prime diapositive così puoi controllarle.',
  },
};

export default pdfToPowerpoint;
