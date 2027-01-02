import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-powerpoint.ts). Missing or '' keys fall back to English. */
const pdfToPowerpoint: DeepPartial<WorkspaceMessages['pdf-to-powerpoint']> = {
  // Convert {pages} to PowerPoint
  convert: 'Convertir {pages} a PowerPoint',
  settings: {
    // Slides
    slides: 'Diapositivas',
    // Slide content
    content: 'Contenido de las diapositivas',
    // Editable text
    editable: 'Texto editable',
    // Exact look
    exact: 'Aspecto exacto',
    // Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.
    editableHint:
      'El texto se convierte en cuadros de texto que puede editar, con el tamaño, el grosor y el color originales. Las imágenes, las formas y los fondos permanecen como una sola imagen detrás de ellos.',
    // Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.
    exactHint:
      'Cada página se convierte en una imagen en su diapositiva. Tiene exactamente el mismo aspecto que el PDF, pero el texto no se puede editar.',
    // Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.
    info: 'Las diapositivas toman el tamaño de la primera página. Las fuentes que incrusta el PDF se sustituyen por la fuente más cercana instalada con PowerPoint, por lo que el ancho de las líneas puede variar ligeramente. Los gráficos y las tablas no se reconstruyen como objetos de PowerPoint. Las páginas escaneadas necesitan {ocr} antes de poder editar su texto.',
  },
  errors: {
    // The presentation could not be verified, so it was not saved.
    outputInvalid: 'No se ha podido verificar la presentación, así que no se ha guardado.',
  },
  steps: {
    // Building slide {slide} of {total}…
    building: 'Creando la diapositiva {slide} de {total}…',
  },
  result: {
    // {slides} • {textBoxes}
    detail: '{slides} • {textBoxes}',
    slides: {
      // one: {count} slide
      one: '{count} diapositiva',
      // other: {count} slides
      other: '{count} diapositivas',
    },
    textBoxes: {
      // one: {count} text box
      one: '{count} cuadro de texto',
      // other: {count} text boxes
      other: '{count} cuadros de texto',
    },
    imageOnly: {
      // one: Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.
      one: 'La página {pages} no tenía texto editable y se conserva como imagen. Para escaneos, ejecute antes {ocr}.',
      // other: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      other:
        'Las páginas {pages} no tenían texto editable y se conservan como imágenes. Para escaneos, ejecute antes {ocr}.',
    },
  },
  outline: {
    // Slide outline
    title: 'Esquema de diapositivas',
    // {width} × {height} slides
    size: 'Diapositivas de {width} × {height}',
    // Slide {slide}
    slide: 'Diapositiva {slide}',
    // Picture only
    pictureOnly: 'Solo imagen',
    // Converted by the server; open the presentation to review it.
    server: 'Convertido por el servidor; abra la presentación para revisarla.',
    // Every slide is a picture of its page.
    exactDone: 'Cada diapositiva es una imagen de su página.',
    // After conversion, the text boxes on the first slides are listed here so you can check them.
    empty:
      'Tras la conversión, aquí se enumeran los cuadros de texto de las primeras diapositivas para que pueda comprobarlos.',
  },
};

export default pdfToPowerpoint;
