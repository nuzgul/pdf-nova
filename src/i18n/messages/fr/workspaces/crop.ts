import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/crop.ts). Missing or '' keys fall back to English. */
const crop: DeepPartial<WorkspaceMessages['crop']> = {
  margins: {
    // Measurement unit
    title: 'Unité de mesure',
    // Unit
    unitLabel: 'Unité',
    // mm
    unitMm: 'mm',
    // in
    unitIn: 'po',
    // pt
    unitPt: 'pt',
    // Presets
    presets: 'Préréglages',
    // Auto-detect content
    autoDetect: 'Détecter automatiquement le contenu',
    // Detecting…
    detecting: 'Détection…',
    // Trim {mm} mm from every edge
    trim: 'Rogner {mm} mm sur chaque bord',
    // No content found on this page to crop around.
    nothingFound: 'Aucun contenu à encadrer n’a été trouvé sur cette page.',
    // Margins
    heading: 'Marges',
    // Linked
    linked: 'Liées',
    // Independent
    independent: 'Indépendantes',
    // Top
    top: 'Haut',
    // Bottom
    bottom: 'Bas',
    // Left
    left: 'Gauche',
    // Right
    right: 'Droite',
  },
  preview: {
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Reset bounds
    reset: 'Réinitialiser le cadre',
  },
  scope: {
    // Application scope
    title: 'Pages concernées',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // Pages to crop
    label: 'Pages à rogner',
    // Current page only (page {page})
    current: 'Page actuelle uniquement (page {page})',
    // All pages
    all: 'Toutes les pages',
    // All pages ({count})
    allCount: 'Toutes les pages ({count})',
    // Odd pages only
    odd: 'Pages impaires uniquement',
    // Even pages only
    even: 'Pages paires uniquement',
    // Custom range
    custom: 'Plage personnalisée',
    // Pages
    pagesField: 'Pages',
    // e.g. 1-8, 12
    placeholder: 'p. ex. 1-8, 12',
    // Sets the PDF crop box — lossless and reversible
    lossless: 'Définit la zone de rognage du PDF — sans perte et réversible',
    // Hidden content is not deleted (use Redact for that)
    hiddenNote: 'Le contenu masqué n’est pas supprimé (utilisez Caviarder un PDF pour cela)',
    // Apply Crop & Download
    run: 'Appliquer le rognage et télécharger',
  },
  steps: {
    // Choose at least one page to crop.
    noPages: 'Choisissez au moins une page à rogner.',
    // Set a crop margin first — drag the edges of the box or enter values.
    noMargin:
      'Définissez d’abord une marge de rognage — faites glisser les bords du cadre ou saisissez des valeurs.',
    // Reading file…
    reading: 'Lecture du fichier…',
    cropping: {
      // one: Cropping {count} page…
      one: 'Rognage de {count} page…',
      // other: Cropping {count} pages…
      other: 'Rognage de {count} pages…',
    },
    // cropped
    suffixCropped: 'rogné',
  },
};

export default crop;
