import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/repair.ts). Missing or '' keys fall back to English. */
const repair: DeepPartial<WorkspaceMessages['repair']> = {
  // Choose a damaged PDF
  choose: 'Elegir un PDF dañado',
  // Repair PDF
  button: 'Reparar PDF',
  steps: {
    // Reading the file and rebuilding its structure…
    repairing: 'Leyendo el archivo y reconstruyendo su estructura…',
  },
  status: {
    // This file can’t be opened as it is.
    invalid: 'Este archivo no se puede abrir tal como está.',
    // This PDF is password-protected.
    encrypted: 'Este PDF está protegido con contraseña.',
    // This PDF opens, but it may still have structural problems.
    ready: 'Este PDF se abre, pero puede que aún tenga problemas estructurales.',
    // Checking the file…
    checking: 'Comprobando el archivo…',
    // Unlock it first with its password, then repair the unlocked copy.
    encryptedHint: 'Desbloquéelo primero con su contraseña y luego repare la copia desbloqueada.',
    // Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.
    hint: 'La reparación reconstruye la estructura del archivo y le indica lo que ha encontrado. No se sube nada.',
  },
  // Recovered pages
  recovered: 'Páginas recuperadas',
  panel: {
    // Repair report
    title: 'Informe de reparación',
    // Found
    found: 'Encontrado',
    // No structural problems. The file was rewritten cleanly.
    noProblems: 'No hay problemas estructurales. El archivo se ha reescrito limpiamente.',
    // Problems found
    problemsLabel: 'Problemas encontrados',
    // Done
    done: 'Hecho',
    // Repairs made
    repairsLabel: 'Reparaciones realizadas',
    resultTitle: {
      // one: {count} page recovered
      one: '{count} página recuperada',
      // other: {count} pages recovered
      other: '{count} páginas recuperadas',
    },
    pages: {
      // one: {count} page
      one: '{count} página',
      // other: {count} pages
      other: '{count} páginas',
    },
    // Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.
    hint: 'Corrige datos de referencias cruzadas erróneos o ausentes, finales cortados, datos basura antes de la cabecera y listas de páginas perdidas. El contenido que falta en el archivo no se puede recuperar.',
  },
  report: {
    // The PDF header is missing.
    headerMissing: 'Falta la cabecera del PDF.',
    headerJunk: {
      // one: There are {count} bytes of unexpected data before the PDF header.
      one: 'Hay {count} bytes de datos inesperados antes de la cabecera del PDF.',
      // other: There are {count} bytes of unexpected data before the PDF header.
      other: 'Hay {count} bytes de datos inesperados antes de la cabecera del PDF.',
    },
    // The end of the file is missing (it may have been cut off).
    endMissing: 'Falta el final del archivo (puede que se haya cortado).',
    // The cross-reference pointer is missing.
    xrefPointerMissing: 'Falta el puntero de referencias cruzadas.',
    // The cross-reference table points to the wrong place, so readers cannot find the objects.
    xrefWrongPlace:
      'La tabla de referencias cruzadas apunta a un lugar equivocado, por lo que los lectores no encuentran los objetos.',
    // Some cross-reference entries point to the wrong place.
    xrefEntriesWrong: 'Algunas entradas de referencias cruzadas apuntan a un lugar equivocado.',
    // The end of the file is damaged.
    endDamaged: 'El final del archivo está dañado.',
    // The list of pages is missing.
    pageListMissing: 'Falta la lista de páginas.',
    // Removed the data before the header.
    removedHeaderData: 'Se han eliminado los datos anteriores a la cabecera.',
    removedEndData: {
      // one: Removed {count} bytes of damaged data at the end.
      one: 'Se han eliminado {count} bytes de datos dañados al final.',
      // other: Removed {count} bytes of damaged data at the end.
      other: 'Se han eliminado {count} bytes de datos dañados al final.',
    },
    foundPages: {
      // one: Found {count} page and put them back in file order (check the order).
      one: 'Se ha encontrado {count} página y se ha vuelto a colocar en el orden del archivo (compruebe el orden).',
      // other: Found {count} pages and put them back in file order (check the order).
      other:
        'Se han encontrado {count} páginas y se han vuelto a colocar en el orden del archivo (compruebe el orden).',
    },
    // Copied the pages into a new file (bookmarks and form fields could not be kept).
    copiedPages:
      'Se han copiado las páginas a un archivo nuevo (no se han podido conservar los marcadores ni los campos de formulario).',
    // Wrote a new cross-reference table and file trailer.
    newXref: 'Se han escrito una nueva tabla de referencias cruzadas y un nuevo final de archivo.',
  },
};

export default repair;
