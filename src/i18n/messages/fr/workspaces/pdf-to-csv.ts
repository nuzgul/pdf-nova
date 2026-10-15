import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-csv.ts). Missing or '' keys fall back to English. */
const pdfToCsv: DeepPartial<WorkspaceMessages['pdf-to-csv']> = {
  settings: {
    // CSV settings
    title: 'Paramètres CSV',
    // One CSV file per
    mode: 'Un fichier CSV par',
    // Table
    table: 'Tableau',
    // Page
    page: 'Page',
    // Only the detected tables are exported; text around them is left out.
    tableHint: 'Seuls les tableaux détectés sont exportés ; le texte qui les entoure est ignoré.',
    // Every line of the page is exported, tables in columns and other text in the first column.
    pageHint:
      'Chaque ligne de la page est exportée : les tableaux en colonnes, le reste du texte dans la première colonne.',
    // Delimiter
    delimiter: 'Séparateur',
    // Comma ( , )
    comma: 'Virgule ( , )',
    // Semicolon ( ; )
    semicolon: 'Point-virgule ( ; )',
    // UTF-8 byte order mark
    bom: 'Marque d’ordre des octets UTF-8',
    // Lets Excel show accented and non-Latin letters correctly. Turn off for tools that dislike it.
    bomHint:
      'Permet à Excel d’afficher correctement les lettres accentuées et non latines. À désactiver pour les outils qui ne la gèrent pas.',
    // Write numbers as plain numbers
    numbers: 'Écrire les nombres sous forme de nombres simples',
    // 1,250.00 becomes 1250, (84.20) becomes -84.2 and $1,200 becomes 1200 in table rows. Turn off to keep the text as printed.
    numbersHint:
      '1,250.00 devient 1250, (84.20) devient -84.2 et $1,200 devient 1200 dans les lignes de tableau. Désactivez pour conserver le texte tel qu’il est imprimé.',
    // Decimal mark
    decimal: 'Séparateur décimal',
    // Point ( 1250.5 )
    decimalPoint: 'Point ( 1250.5 )',
    // Comma ( 1250,5 )
    decimalComma: 'Virgule ( 1250,5 )',
    // Columns are found from how the text lines up. Cells that start with = + - or @ and are not numbers get a leading apostrophe so spreadsheets do not run them as formulas. Scanned pages need {ocr} first.
    info: 'Les colonnes sont déterminées d’après l’alignement du texte. Les cellules qui commencent par = + - ou @ et ne sont pas des nombres reçoivent une apostrophe initiale pour que les tableurs ne les exécutent pas comme des formules. Les pages numérisées doivent d’abord passer par {ocr}.',
  },
  // The tables could not be read from this PDF.
  failed: 'Les tableaux n’ont pas pu être lus dans ce PDF.',
  // This PDF looks like a scan or a photo — its pages are images. Run OCR PDF first so the numbers can be read, then open the result here.
  noText:
    'Ce PDF ressemble à un scan ou à une photo : ses pages sont des images. Lancez d’abord OCR PDF pour que les nombres puissent être lus, puis ouvrez le résultat ici.',
  emptyPages: {
    // one: Page {pages} had no selectable text. {ocr} to include them.
    one: 'La page {pages} ne contenait aucun texte sélectionnable. {ocr} pour l’inclure.',
    // other: Pages {pages} had no selectable text. {ocr} to include them.
    other: 'Les pages {pages} ne contenaient aucun texte sélectionnable. {ocr} pour les inclure.',
  },
  // Run OCR PDF
  emptyPagesOcr: 'Lancez OCR PDF',
  noTables: {
    // No tables found
    title: 'Aucun tableau trouvé',
    // No lines with two or more aligned columns were detected. Choose “Page” to export every line of each page instead.
    body: 'Aucune ligne comportant au moins deux colonnes alignées n’a été détectée. Choisissez « Page » pour exporter à la place chaque ligne de chaque page.',
    // One CSV per page
    action: 'Un CSV par page',
  },
  list: {
    // Tables found
    tables: 'Tableaux trouvés',
    // Pages
    pages: 'Pages',
    // {chosen} of {total} selected
    selectedOf: 'Sélection : {chosen} sur {total}',
    // Page {page}, table {index}
    tableLabel: 'Page {page}, tableau {index}',
    // Page {page}
    pageLabel: 'Page {page}',
    // {rows} × {columns}
    tableDetail: '{rows} × {columns}',
    rows: {
      // one: {count} row
      one: '{count} ligne',
      // other: {count} rows
      other: '{count} lignes',
    },
    columns: {
      // one: {count} column
      one: '{count} colonne',
      // other: {count} columns
      other: '{count} colonnes',
    },
    lines: {
      // one: {count} line
      one: '{count} ligne',
      // other: {count} lines
      other: '{count} lignes',
    },
    // Include {label}
    include: 'Inclure {label}',
    // Download {name}
    download: 'Télécharger {name}',
    // Download {count} CSV files (ZIP)
    downloadMany: 'Télécharger {count} fichiers CSV (ZIP)',
    // Download CSV
    downloadOne: 'Télécharger le CSV',
  },
  preview: {
    // CSV preview
    title: 'Aperçu du CSV',
    // Showing the first {shown} of {rows}; the file has all of them.
    truncated: 'Affichage des {shown} premières lignes ({rows} au total) ; le fichier les contient toutes.',
  },
};

export default pdfToCsv;
