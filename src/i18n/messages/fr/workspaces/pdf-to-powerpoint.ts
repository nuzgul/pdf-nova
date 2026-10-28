import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-powerpoint.ts). Missing or '' keys fall back to English. */
const pdfToPowerpoint: DeepPartial<WorkspaceMessages['pdf-to-powerpoint']> = {
  // Convert {pages} to PowerPoint
  convert: 'Convertir {pages} en PowerPoint',
  settings: {
    // Slides
    slides: 'Diapositives',
    // Slide content
    content: 'Contenu des diapositives',
    // Editable text
    editable: 'Texte modifiable',
    // Exact look
    exact: 'Rendu fidèle',
    // Text becomes text boxes you can edit, in the original size, weight and colour. Pictures, shapes and backgrounds stay as one picture behind them.
    editableHint:
      'Le texte devient des zones de texte modifiables, avec la taille, la graisse et la couleur d’origine. Les images, formes et arrière-plans restent une seule image placée derrière.',
    // Each page becomes a picture on its slide. It looks exactly like the PDF but the text cannot be edited.
    exactHint:
      'Chaque page devient une image sur sa diapositive. Le rendu est identique au PDF, mais le texte n’est pas modifiable.',
    // Slides take the size of the first page. Fonts the PDF embeds are replaced by the closest font installed with PowerPoint, so line widths can differ slightly. Charts and tables are not rebuilt as PowerPoint objects. Scanned pages need {ocr} before their text can be edited.
    info: 'Les diapositives prennent la taille de la première page. Les polices intégrées au PDF sont remplacées par la police la plus proche installée avec PowerPoint, d’où de légères différences de largeur de ligne. Les graphiques et les tableaux ne sont pas reconstruits en objets PowerPoint. Les pages numérisées doivent passer par {ocr} avant que leur texte puisse être modifié.',
  },
  errors: {
    // The presentation could not be verified, so it was not saved.
    outputInvalid: 'La présentation n’a pas pu être vérifiée ; elle n’a donc pas été enregistrée.',
  },
  steps: {
    // Building slide {slide} of {total}…
    building: 'Création de la diapositive {slide} sur {total}…',
  },
  result: {
    // {slides} • {textBoxes}
    detail: '{slides} • {textBoxes}',
    slides: {
      // one: {count} slide
      one: '{count} diapositive',
      // other: {count} slides
      other: '{count} diapositives',
    },
    textBoxes: {
      // one: {count} text box
      one: '{count} zone de texte',
      // other: {count} text boxes
      other: '{count} zones de texte',
    },
    imageOnly: {
      // one: Page {pages} had no editable text and is kept as a picture. For scans, run {ocr} first.
      one: 'La page {pages} ne contenait aucun texte modifiable et est conservée sous forme d’image. Pour les scans, lancez d’abord {ocr}.',
      // other: Pages {pages} had no editable text and are kept as pictures. For scans, run {ocr} first.
      other:
        'Les pages {pages} ne contenaient aucun texte modifiable et sont conservées sous forme d’images. Pour les scans, lancez d’abord {ocr}.',
    },
  },
  outline: {
    // Slide outline
    title: 'Plan des diapositives',
    // {width} × {height} slides
    size: 'Diapositives de {width} × {height}',
    // Slide {slide}
    slide: 'Diapositive {slide}',
    // Picture only
    pictureOnly: 'Image uniquement',
    // Converted by the server; open the presentation to review it.
    server: 'Converti par le serveur ; ouvrez la présentation pour la vérifier.',
    // Every slide is a picture of its page.
    exactDone: 'Chaque diapositive est une image de sa page.',
    // After conversion, the text boxes on the first slides are listed here so you can check them.
    empty:
      'Après la conversion, les zones de texte des premières diapositives sont listées ici pour que vous puissiez les vérifier.',
  },
};

export default pdfToPowerpoint;
