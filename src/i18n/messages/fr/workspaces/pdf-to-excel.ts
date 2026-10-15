import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/pdf-to-excel.ts). Missing or '' keys fall back to English. */
const pdfToExcel: DeepPartial<WorkspaceMessages['pdf-to-excel']> = {
  // Convert {pages} to Excel
  convert: 'Convertir {pages} en Excel',
  settings: {
    // Workbook layout
    layout: 'Structure du classeur',
    // Sheet per page
    perPage: 'Une feuille par page',
    // One sheet
    single: 'Une seule feuille',
    // Columns are found from how the text lines up, and numbers such as 1,250.00, (300) or 12% become real numbers. Merged cells, borders and colours are not copied. Scanned pages need {ocr} first.
    info: 'Les colonnes sont déterminées d’après l’alignement du texte, et les nombres comme 1,250.00, (300) ou 12 % deviennent de vrais nombres. Les cellules fusionnées, les bordures et les couleurs ne sont pas copiées. Les pages numérisées doivent d’abord passer par {ocr}.',
  },
  errors: {
    // No selectable text was found — these pages look like scans. Run OCR PDF first, then convert the result to Excel.
    noText:
      'Aucun texte sélectionnable n’a été trouvé : ces pages ressemblent à des scans. Lancez d’abord OCR PDF, puis convertissez le résultat en Excel.',
    // The spreadsheet could not be verified, so it was not saved.
    outputInvalid: 'Le classeur n’a pas pu être vérifié ; il n’a donc pas été enregistré.',
  },
  result: {
    // {sheets} • {rows}
    detail: '{sheets} • {rows}',
    sheets: {
      // one: {count} sheet
      one: '{count} feuille',
      // other: {count} sheets
      other: '{count} feuilles',
    },
    rows: {
      // one: {count} row
      one: '{count} ligne',
      // other: {count} rows
      other: '{count} lignes',
    },
    emptyPages: {
      // one: Page {pages} had no selectable text. Run {ocr} first to include them.
      one: 'La page {pages} ne contenait aucun texte sélectionnable. Lancez d’abord {ocr} pour l’inclure.',
      // other: Pages {pages} had no selectable text. Run {ocr} first to include them.
      other:
        'Les pages {pages} ne contenaient aucun texte sélectionnable. Lancez d’abord {ocr} pour les inclure.',
    },
  },
  preview: {
    // Spreadsheet preview
    title: 'Aperçu du classeur',
    split: {
      // one: {count} table row split into columns
      one: '{count} ligne de tableau répartie en colonnes',
      // other: {count} table rows split into columns
      other: '{count} lignes de tableau réparties en colonnes',
    },
    // First sheet preview
    table: 'Aperçu de la première feuille',
    // Converted by the server; open the workbook to review it.
    server: 'Converti par le serveur ; ouvrez le classeur pour le vérifier.',
    // After conversion, the first rows of the workbook are shown here so you can check the columns.
    empty:
      'Après la conversion, les premières lignes du classeur s’affichent ici pour que vous puissiez vérifier les colonnes.',
  },
  steps: {
    // Reading tables on page {page} of {total}…
    reading: 'Lecture des tableaux de la page {page} sur {total}…',
  },
};

export default pdfToExcel;
