import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/split.ts). Missing or '' keys fall back to English. */
const split: DeepPartial<WorkspaceMessages['split']> = {
  header: {
    // Selected pages
    selectedPages: 'Pages sélectionnées',
    // {selected} of {total}
    selectedOfTotal: '{selected} sur {total}',
    // Output files
    outputFiles: 'Fichiers de sortie',
    // Reset selection
    resetSelection: 'Réinitialiser la sélection',
  },
  strategy: {
    // Pages to Extract
    titleExtract: 'Pages à extraire',
    // Split Strategy
    titleSplit: 'Stratégie de division',
    // Split mode
    modeLabel: 'Mode de division',
    // Ranges
    modeRanges: 'Plages',
    // Every N
    modeEvery: 'Tous les N',
    // Burst
    modeBurst: 'Page par page',
    // Odd / Even
    modeOddEven: 'Impaires / paires',
    // Pages
    pages: 'Pages',
    // Ranges (one file per range)
    ranges: 'Plages (un fichier par plage)',
    // e.g. 1-3, 5, 8-{last}
    placeholder: 'p. ex. 1-3, 5, 8-{last}',
    // e.g. 1-3, 5, 8-10
    placeholderEmpty: 'p. ex. 1-3, 5, 8-10',
    // Selected pages are saved into one new PDF.
    hintExtract: 'Les pages sélectionnées sont enregistrées dans un nouveau PDF.',
    // Separate ranges with commas.
    hintSplit: 'Séparez les plages par des virgules.',
    // {documents} • {pages}.
    summary: '{documents} • {pages}.',
    // {documents} • {pages} ({leftOut}).
    summaryLeftOut: '{documents} • {pages} ({leftOut}).',
    documents: {
      // one: {count} output document
      one: '{count} document de sortie',
      // other: {count} output documents
      other: '{count} documents de sortie',
    },
    pagesSelected: {
      // one: {count} page selected
      one: '{count} page sélectionnée',
      // other: {count} pages selected
      other: '{count} pages sélectionnées',
    },
    leftOut: {
      // one: {count} left out
      one: '{count} exclue',
      // other: {count} left out
      other: '{count} exclues',
    },
    // Quick presets
    presets: 'Sélections rapides',
    // All pages
    presetAll: 'Toutes les pages',
    // Odd pages
    presetOdd: 'Pages impaires',
    // Even pages
    presetEven: 'Pages paires',
    // First page
    presetFirst: 'Première page',
    // Last page
    presetLast: 'Dernière page',
    // Pages per file
    pagesPerFile: 'Pages par fichier',
    createsFiles: {
      // one: Creates {count} file.
      one: 'Crée {count} fichier.',
      // other: Creates {count} files.
      other: 'Crée {count} fichiers.',
    },
    // Every page becomes its own PDF.
    burst: 'Chaque page devient son propre PDF.',
    // Every page becomes its own PDF — {files}.
    burstCount: 'Chaque page devient son propre PDF — {files}.',
    burstFiles: {
      // one: {count} file
      one: '{count} fichier',
      // other: {count} files
      other: '{count} fichiers',
    },
    // Creates two PDFs: one with the odd pages and one with the even pages — handy for fixing duplex scans.
    oddEven:
      'Crée deux PDF : l’un avec les pages impaires, l’autre avec les pages paires — pratique pour corriger des numérisations recto verso.',
    // File naming
    naming: 'Nom des fichiers',
    // Tokens: {tokens} — e.g. {example}
    namingHint: 'Variables : {tokens} — p. ex. {example}',
    // {name}_part_{n}
    patternSplit: '{name}_partie_{n}',
    // {name}_pages_{pages}
    patternExtract: '{name}_pages_{pages}',
    // document
    defaultName: 'document',
    // split
    suffixZip: 'division',
    // Lossless extraction
    lossless: 'Extraction sans perte',
    // Pages are copied as-is — fonts, images and colour profiles are preserved.
    losslessHint:
      'Les pages sont copiées telles quelles : polices, images et profils colorimétriques sont conservés.',
  },
  inspector: {
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Page Layout Inspector
    title: 'Inspecteur de mise en page',
    // Click pages to include or exclude them.
    hintEditable: 'Cliquez sur les pages pour les inclure ou les exclure.',
    // Preview of the files that will be created.
    hintPreview: 'Aperçu des fichiers qui seront créés.',
    // Select all
    selectAll: 'Tout sélectionner',
    // Invert
    invert: 'Inverser',
    // Part {n} ({pages})
    partRange: 'Partie {n} ({pages})',
    // Part {n}
    part: 'Partie {n}',
    moreParts: {
      // one: +{count} more
      one: '+{count} autre',
      // other: +{count} more
      other: '+{count} autres',
    },
  },
  manifest: {
    // Output
    titleExtract: 'Sortie',
    // Extraction Manifest
    titleSplit: 'Fichiers à créer',
    // Ready
    ready: 'Prêt',
    // Choose pages to see the files that will be created.
    emptyWithFile: 'Choisissez des pages pour voir les fichiers qui seront créés.',
    // Open a PDF to plan your split.
    emptyNoFile: 'Ouvrez un PDF pour planifier votre division.',
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // {pages} ({list})
    pagesList: '{pages} ({list})',
    moreFiles: {
      // one: …and {count} more file
      one: '…et {count} autre fichier',
      // other: …and {count} more files
      other: '…et {count} autres fichiers',
    },
    // Split complete — ZIP downloaded
    resultZip: 'Division terminée — ZIP téléchargé',
    // Your PDF is ready
    resultPdf: 'Votre PDF est prêt',
    runZip: {
      // one: Split & Download ZIP ({count} PDF)
      one: 'Diviser et télécharger le ZIP ({count} PDF)',
      // other: Split & Download ZIP ({count} PDFs)
      other: 'Diviser et télécharger le ZIP ({count} PDF)',
    },
    // Extract & Download PDF
    runExtract: 'Extraire et télécharger le PDF',
    // Split & Download PDF
    runSplit: 'Diviser et télécharger le PDF',
  },
  steps: {
    // Select at least one page.
    noPages: 'Sélectionnez au moins une page.',
    // Reading file…
    reading: 'Lecture du fichier…',
    // Extracting pages…
    extracting: 'Extraction des pages…',
    creating: {
      // one: Creating {count} document…
      one: 'Création de {count} document…',
      // other: Creating {count} documents…
      other: 'Création de {count} documents…',
    },
    // Packing ZIP…
    packing: 'Création de l’archive ZIP…',
    zipDetail: {
      // one: {count} PDF
      one: '{count} PDF',
      // other: {count} PDFs
      other: '{count} PDF',
    },
  },
};

export default split;
