import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-powerpoint.ts). Missing or '' keys fall back to English. */
const pdfToPowerpoint: DeepPartial<WorkspaceMessages['pdf-to-powerpoint']> = {
  // Convert {pages} to PowerPoint
  convert: '{pages} in PowerPoint konvertieren',
  settings: {
    // Slides
    slides: 'Folien',
    // Slide content
    content: 'Folieninhalt',
    // Editable text
    editable: 'Bearbeitbarer Text',
    // Exact look
    exact: 'Exaktes Aussehen',
    // Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.
    editableHint:
      'Text wird zu bearbeitbaren Textfeldern in Originalgröße, -stärke und -farbe. Bilder, Formen und Hintergründe bleiben als ein Bild dahinter erhalten.',
    // Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.
    exactHint:
      'Jede Seite wird zu einem Bild auf ihrer Folie. Sie sieht genau wie das PDF aus, der Text lässt sich aber nicht bearbeiten.',
    // Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.
    info: 'Die Folien übernehmen die Größe der ersten Seite. Im PDF eingebettete Schriften werden durch die ähnlichste mit PowerPoint installierte Schrift ersetzt, daher können Zeilenbreiten leicht abweichen. Diagramme und Tabellen werden nicht als PowerPoint-Objekte neu aufgebaut. Gescannte Seiten benötigen {ocr}, bevor ihr Text bearbeitet werden kann.',
  },
  errors: {
    // The presentation could not be verified, so it was not saved.
    outputInvalid: 'Die Präsentation konnte nicht überprüft werden und wurde daher nicht gespeichert.',
  },
  steps: {
    // Building slide {slide} of {total}…
    building: 'Folie {slide} von {total} wird erstellt …',
  },
  result: {
    // {slides} • {textBoxes}
    detail: '{slides} • {textBoxes}',
    slides: {
      // one: {count} slide
      one: '{count} Folie',
      // other: {count} slides
      other: '{count} Folien',
    },
    textBoxes: {
      // one: {count} text box
      one: '{count} Textfeld',
      // other: {count} text boxes
      other: '{count} Textfelder',
    },
    imageOnly: {
      // one: Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.
      one: 'Seite {pages} enthielt keinen bearbeitbaren Text und bleibt als Bild erhalten. Führen Sie bei Scans zuerst {ocr} aus.',
      // other: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      other:
        'Die Seiten {pages} enthielten keinen bearbeitbaren Text und bleiben als Bilder erhalten. Führen Sie bei Scans zuerst {ocr} aus.',
    },
  },
  outline: {
    // Slide outline
    title: 'Foliengliederung',
    // {width} × {height} slides
    size: 'Folien {width} × {height}',
    // Slide {slide}
    slide: 'Folie {slide}',
    // Picture only
    pictureOnly: 'Nur Bild',
    // Converted by the server; open the presentation to review it.
    server: 'Vom Server konvertiert; öffnen Sie die Präsentation, um sie zu prüfen.',
    // Every slide is a picture of its page.
    exactDone: 'Jede Folie ist ein Bild ihrer Seite.',
    // After conversion, the text boxes on the first slides are listed here so you can check them.
    empty:
      'Nach der Konvertierung werden hier die Textfelder der ersten Folien aufgelistet, damit Sie sie prüfen können.',
  },
};

export default pdfToPowerpoint;
