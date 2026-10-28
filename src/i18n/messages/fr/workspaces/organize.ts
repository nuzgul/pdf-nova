import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/organize.ts). Missing or '' keys fall back to English. */
const organize: DeepPartial<WorkspaceMessages['organize']> = {
  // Choose a PDF
  choose: 'Choisir un PDF',
  header: {
    // {pages} • {files} • {size}
    summary: '{pages} • {files} • {size}',
    pages: {
      // one: {count} page in output
      one: '{count} page en sortie',
      // other: {count} pages in output
      other: '{count} pages en sortie',
    },
    files: {
      // one: {count} source file
      one: '{count} fichier source',
      // other: {count} source files
      other: '{count} fichiers sources',
    },
    // Start over
    startOver: 'Recommencer',
    // Save PDF
    save: 'Enregistrer le PDF',
  },
  toolbar: {
    // Page actions
    label: 'Actions sur les pages',
    // Select all ({count})
    selectAll: 'Tout sélectionner ({count})',
    // Clear
    clear: 'Désélectionner',
    // Invert
    invert: 'Inverser',
    // Rotate selected pages left
    rotateLeftSelected: 'Faire pivoter les pages sélectionnées vers la gauche',
    // Rotate all pages left
    rotateLeftAll: 'Faire pivoter toutes les pages vers la gauche',
    // Rotate selected pages right
    rotateRightSelected: 'Faire pivoter les pages sélectionnées vers la droite',
    // Rotate all pages right
    rotateRightAll: 'Faire pivoter toutes les pages vers la droite',
    // Rotate left
    rotateLeftTitle: 'Pivoter à gauche',
    // Rotate right
    rotateRightTitle: 'Pivoter à droite',
    // Duplicate selected pages
    duplicate: 'Dupliquer les pages sélectionnées',
    // Duplicate
    duplicateTitle: 'Dupliquer',
    // Delete ({count})
    delete: 'Supprimer ({count})',
    // Extract selected
    extractSelected: 'Extraire la sélection',
    // Insert PDF
    insert: 'Insérer un PDF',
    // Density:
    density: 'Densité :',
    // Thumbnail size
    thumbnailSize: 'Taille des miniatures',
    // Large
    large: 'Grande',
    // Medium
    medium: 'Moyenne',
    // Small
    small: 'Petite',
  },
  grid: {
    // Drag the handle on a page to reorder it (or focus it and use the arrow keys). Shift-click to select a range.
    hint: 'Faites glisser la poignée d’une page pour la déplacer (ou donnez-lui le focus et utilisez les flèches du clavier). Maj + clic pour sélectionner une plage.',
    // Pages in output order
    listLabel: 'Pages dans l’ordre de sortie',
    // Select page {n}
    select: 'Sélectionner la page {n}',
    // P. {n}
    position: 'P. {n}',
    // Move page {n}. Use arrow keys to reorder.
    move: 'Déplacer la page {n}. Utilisez les flèches pour la réordonner.',
    // Page {n} (source page {source})
    thumbnail: 'Page {n} (page source {source})',
    // Rotate page {n} left
    rotateLeft: 'Faire pivoter la page {n} vers la gauche',
    // Rotate page {n} right
    rotateRight: 'Faire pivoter la page {n} vers la droite',
    // Delete page {n}
    delete: 'Supprimer la page {n}',
    // p. {page}
    sourcePage: 'p. {page}',
    // {degrees}°
    rotation: '{degrees}°',
    // Append pages
    appendLabel: 'Ajouter des pages',
    // Add another PDF
    appendHint: 'Ajouter un autre PDF',
  },
  rotate: {
    // Rotate
    title: 'Rotation',
    appliesSelected: {
      // one: Applies to {count} selected page.
      one: 'S’applique à {count} page sélectionnée.',
      // other: Applies to {count} selected pages.
      other: 'S’applique à {count} pages sélectionnées.',
    },
    // Applies to all pages.
    appliesAll: 'S’applique à toutes les pages.',
    // Left
    left: 'Gauche',
    // 180°
    half: '180°',
    // Right
    right: 'Droite',
  },
  deletePages: {
    // Delete pages
    title: 'Supprimer des pages',
    // Pages to delete
    label: 'Pages à supprimer',
    // e.g. 2, 5-7
    placeholder: 'p. ex. 2, 5-7',
    // Uses the page numbers of the original file.
    hint: 'Utilise les numéros de page du fichier d’origine.',
    // Delete these pages
    run: 'Supprimer ces pages',
  },
  settings: {
    // Assembly Settings
    title: 'Assemblage',
    selected: {
      // one: {count} selected
      one: '{count} sélectionnée',
      // other: {count} selected
      other: '{count} sélectionnées',
    },
    // Pages: {list}
    pages: 'Pages : {list}',
    // To first
    toFirst: 'Au début',
    // To last
    toLast: 'À la fin',
    // Reverse selected
    reverseSelected: 'Inverser l’ordre de la sélection',
    // Reverse all
    reverseAll: 'Inverser l’ordre de toutes les pages',
    // Page size
    pageSize: 'Format des pages',
    // Page standard
    pageStandard: 'Norme de format',
    // Keep original sizes
    sizeOriginal: 'Conserver les formats d’origine',
    // ISO A4 (210 × 297 mm)
    sizeA4: 'ISO A4 (210 × 297 mm)',
    // US Letter (8.5 × 11 in)
    sizeLetter: 'Lettre US (8,5 × 11 po)',
    // Export
    export: 'Export',
    // Remove metadata
    removeMetadata: 'Supprimer les métadonnées',
    // Clear author, title, software and dates from the saved file.
    removeMetadataHint: 'Efface l’auteur, le titre, le logiciel et les dates du fichier enregistré.',
    // Source files
    sourceFiles: 'Fichiers sources',
    // Remove
    removeSource: 'Retirer',
    save: {
      // one: Save {count} page as PDF
      one: 'Enregistrer {count} page en PDF',
      // other: Save {count} pages as PDF
      other: 'Enregistrer {count} pages en PDF',
    },
  },
  steps: {
    // There are no pages to save.
    noPages: 'Il n’y a aucune page à enregistrer.',
    // Reading files…
    reading: 'Lecture des fichiers…',
    assembling: {
      // one: Assembling {count} page…
      one: 'Assemblage de {count} page…',
      // other: Assembling {count} pages…
      other: 'Assemblage de {count} pages…',
    },
    // Standardising page size…
    resizing: 'Uniformisation du format des pages…',
    // Removing metadata…
    removingMetadata: 'Suppression des métadonnées…',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // extract
    suffixExtract: 'extrait',
    // rotated
    suffixRotated: 'pivoté',
    // edited
    suffixEdited: 'modifié',
    // organized
    suffixOrganized: 'organisé',
    // document
    defaultName: 'document',
  },
};

export default organize;
