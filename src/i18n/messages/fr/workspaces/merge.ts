import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/merge.ts). Missing or '' keys fall back to English. */
const merge: DeepPartial<WorkspaceMessages['merge']> = {
  summary: {
    // Output file
    outputFile: 'Fichier de sortie',
    files: {
      // one: {count} File
      one: '{count} fichier',
      // other: {count} Files
      other: '{count} fichiers',
    },
    pages: {
      // one: {count} Page
      one: '{count} page',
      // other: {count} Pages
      other: '{count} pages',
    },
    // {size} input
    input: '{size} en entrée',
  },
  sources: {
    // Source Files
    title: 'Fichiers sources',
    items: {
      // one: {count} item
      one: '{count} élément',
      // other: {count} items
      other: '{count} éléments',
    },
    // Sort & Organize
    sortHeading: 'Trier et organiser',
    // Sort alphabetically
    sortByName: 'Trier par ordre alphabétique',
    // Sort by date modified
    sortByDate: 'Trier par date de modification',
    // Reverse order
    reverse: 'Inverser l’ordre',
    // Remove all files
    removeAll: 'Retirer tous les fichiers',
    // Files to merge, in order
    listLabel: 'Fichiers à fusionner, dans l’ordre',
    skipped: {
      // one: {count} file can’t be merged and will be skipped.
      one: '{count} fichier ne peut pas être fusionné et sera ignoré.',
      // other: {count} files can’t be merged and will be skipped.
      other: '{count} fichiers ne peuvent pas être fusionnés et seront ignorés.',
    },
    // Unlock PDF
    unlockLink: 'Déverrouiller un PDF',
    // Memory footprint
    memory: 'Mémoire utilisée',
    // {size} in this tab
    inThisTab: '{size} dans cet onglet',
  },
  empty: {
    // Choose PDF files
    choose: 'Choisir des fichiers PDF',
    // Reading your files…
    reading: 'Lecture de vos fichiers…',
    // or drop them here — they stay on your device
    hint: 'ou déposez-les ici : ils restent sur votre appareil',
  },
  // Merging scans? Clean them up first with {removeBlank} or fix sideways pages with {rotate}.
  tip: 'Vous fusionnez des scans ? Nettoyez-les d’abord avec {removeBlank} ou redressez les pages de travers avec {rotate}.',
  // Remove Blank Pages
  tipRemoveBlank: 'Supprimer les pages blanches',
  // Rotate PDF
  tipRotate: 'Faire pivoter un PDF',
  collation: {
    // Visual Collation & Page Flow
    title: 'Assemblage visuel et ordre des pages',
    // Preview the merged order, fine-tune page ranges, rotate or leave out pages.
    intro: 'Prévisualisez l’ordre final, ajustez les plages de pages, faites pivoter ou retirez des pages.',
    // Merge mode
    mode: 'Mode de fusion',
    // Sequential
    sequential: 'Séquentiel',
    // Duplex Interleave
    duplex: 'Recto verso',
    // PRO
    pro: 'PRO',
    // Displaying {pages} across {documents}
    displaying: 'Affichage : {pages} sur {documents}',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    documents: {
      // one: {count} document
      one: '{count} document',
      // other: {count} documents
      other: '{count} documents',
    },
    // Page {page} of {name}
    thumbnail: 'Page {page} de {name}',
    // Rotate page {page} of document {doc}
    rotate: 'Faire pivoter la page {page} du document {doc}',
    // Leave out page {page} of document {doc}
    leaveOut: 'Retirer la page {page} du document {doc}',
    // Page {page}
    outputPage: 'Page {page}',
    // Doc {doc} • P{page}
    source: 'Doc {doc} • p. {page}',
    // More pages in Doc {doc}
    morePages: 'Autres pages du doc {doc}',
    // Expand all
    expand: 'Tout afficher',
    // Collapse
    collapse: 'Réduire',
    // Page {end} → Page {next} (Doc {doc} → Doc {nextDoc})
    boundary: 'Page {end} → page {next} (doc {doc} → doc {nextDoc})',
    // Document {doc}: {name}
    document: 'Document {doc} : {name}',
    pageCount: {
      // one: ({count} page)
      one: '({count} page)',
      // other: ({count} pages)
      other: '({count} pages)',
    },
    // Range:
    range: 'Plage :',
    // Reset document {doc}
    reset: 'Réinitialiser le document {doc}',
    // Reset range and rotation
    resetTitle: 'Réinitialiser la plage et la rotation',
    // All pages of this document are left out.
    allLeftOut: 'Toutes les pages de ce document sont retirées.',
  },
  settings: {
    // Assembly Settings
    title: 'Assemblage',
    // Local
    local: 'Local',
    // Navigation
    navigation: 'Navigation',
    // Add bookmarks for each file
    bookmarks: 'Ajouter un signet pour chaque fichier',
    // Creates a clickable bookmark at the start of every merged document, named after the file.
    bookmarksHint: 'Crée un signet cliquable au début de chaque document fusionné, au nom du fichier.',
    // Page normalization
    normalization: 'Uniformisation des pages',
    // Continuous page numbers
    pageNumbers: 'Numérotation continue',
    // Stamps “Page X of {total}” at the bottom centre of every page.
    pageNumbersHint: 'Ajoute « Page X sur {total} » en bas au centre de chaque page.',
    // Page {n} of {total}
    stamp: 'Page {n} sur {total}',
    // Page size
    pageSize: 'Format des pages',
    // Keep original page sizes
    sizeOriginal: 'Conserver les formats d’origine',
    // Standardize to A4 (210 × 297 mm)
    sizeA4: 'Uniformiser en A4 (210 × 297 mm)',
    // Standardize to US Letter (8.5 × 11 in)
    sizeLetter: 'Uniformiser en Lettre US (8,5 × 11 po)',
    // Output
    output: 'Sortie',
    // File name
    fileName: 'Nom du fichier',
    // merged
    defaultName: 'fusion',
    // Lossless page copy
    lossless: 'Copie des pages sans perte',
    // Pages are copied exactly — text stays selectable and images keep their quality.
    losslessHint:
      'Les pages sont copiées à l’identique : le texte reste sélectionnable et les images gardent leur qualité.',
    // Merge & Download PDF
    run: 'Fusionner et télécharger le PDF',
    // Merged PDF downloaded
    resultTitle: 'PDF fusionné téléchargé',
    // Add PDF files to get started.
    addFiles: 'Ajoutez des fichiers PDF pour commencer.',
    // Add another PDF to combine, or export this one with your settings.
    addAnother: 'Ajoutez un autre PDF à combiner, ou exportez celui-ci avec vos paramètres.',
    // {pages} from {files} will be merged.
    willMerge: 'À fusionner : {pages} de {files}.',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    files: {
      // one: {count} file
      one: '{count} fichier',
      // other: {count} files
      other: '{count} fichiers',
    },
  },
  steps: {
    // Add at least one PDF with pages to merge.
    noPages: 'Ajoutez au moins un PDF contenant des pages à fusionner.',
    // Reading files…
    reading: 'Lecture des fichiers…',
    // Merging {pages}…
    merging: 'Fusion de {pages}…',
    // Standardising page size…
    resizing: 'Uniformisation du format des pages…',
    // Adding page numbers…
    numbering: 'Ajout des numéros de page…',
    // Finishing…
    finishing: 'Finalisation…',
  },
};

export default merge;
