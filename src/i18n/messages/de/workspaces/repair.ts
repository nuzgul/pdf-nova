import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/repair.ts). Missing or '' keys fall back to English. */
const repair: DeepPartial<WorkspaceMessages['repair']> = {
  // Choose a damaged PDF
  choose: 'Beschädigtes PDF auswählen',
  // Repair PDF
  button: 'PDF reparieren',
  steps: {
    // Reading the file and rebuilding its structure…
    repairing: 'Datei wird gelesen und ihre Struktur neu aufgebaut …',
  },
  status: {
    // This file can’t be opened as it is.
    invalid: 'Diese Datei lässt sich so nicht öffnen.',
    // This PDF is password-protected.
    encrypted: 'Dieses PDF ist passwortgeschützt.',
    // This PDF opens, but it may still have structural problems.
    ready: 'Dieses PDF lässt sich öffnen, kann aber noch Strukturprobleme haben.',
    // Checking the file…
    checking: 'Datei wird geprüft …',
    // Unlock it first with its password, then repair the unlocked copy.
    encryptedHint:
      'Entsperren Sie es zuerst mit seinem Passwort und reparieren Sie dann die entsperrte Kopie.',
    // Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.
    hint: 'Die Reparatur baut die Struktur der Datei neu auf und teilt Ihnen mit, was gefunden wurde. Es wird nichts hochgeladen.',
  },
  // Recovered pages
  recovered: 'Wiederhergestellte Seiten',
  panel: {
    // Repair report
    title: 'Reparaturbericht',
    // Found
    found: 'Gefunden',
    // No structural problems. The file was rewritten cleanly.
    noProblems: 'Keine Strukturprobleme. Die Datei wurde sauber neu geschrieben.',
    // Problems found
    problemsLabel: 'Gefundene Probleme',
    // Done
    done: 'Erledigt',
    // Repairs made
    repairsLabel: 'Durchgeführte Reparaturen',
    resultTitle: {
      // one: {count} page recovered
      one: '{count} Seite wiederhergestellt',
      // other: {count} pages recovered
      other: '{count} Seiten wiederhergestellt',
    },
    pages: {
      // one: {count} page
      one: '{count} Seite',
      // other: {count} pages
      other: '{count} Seiten',
    },
    // Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.
    hint: 'Behebt falsche oder fehlende Querverweisdaten, abgeschnittene Dateienden, überflüssige Daten vor dem Header und verlorene Seitenlisten. Inhalte, die in der Datei fehlen, lassen sich nicht zurückholen.',
  },
  report: {
    // The PDF header is missing.
    headerMissing: 'Der PDF-Header fehlt.',
    headerJunk: {
      // one: There are {count} bytes of unexpected data before the PDF header.
      one: 'Vor dem PDF-Header befinden sich {count} Byte unerwarteter Daten.',
      // other: There are {count} bytes of unexpected data before the PDF header.
      other: 'Vor dem PDF-Header befinden sich {count} Byte unerwarteter Daten.',
    },
    // The end of the file is missing (it may have been cut off).
    endMissing: 'Das Dateiende fehlt (möglicherweise wurde es abgeschnitten).',
    // The cross-reference pointer is missing.
    xrefPointerMissing: 'Der Querverweis-Zeiger fehlt.',
    // The cross-reference table points to the wrong place, so readers cannot find the objects.
    xrefWrongPlace:
      'Die Querverweistabelle zeigt auf die falsche Stelle, sodass PDF-Programme die Objekte nicht finden können.',
    // Some cross-reference entries point to the wrong place.
    xrefEntriesWrong: 'Einige Querverweiseinträge zeigen auf die falsche Stelle.',
    // The end of the file is damaged.
    endDamaged: 'Das Dateiende ist beschädigt.',
    // The list of pages is missing.
    pageListMissing: 'Die Seitenliste fehlt.',
    // Removed the data before the header.
    removedHeaderData: 'Die Daten vor dem Header wurden entfernt.',
    removedEndData: {
      // one: Removed {count} bytes of damaged data at the end.
      one: 'Am Ende wurden {count} Byte beschädigter Daten entfernt.',
      // other: Removed {count} bytes of damaged data at the end.
      other: 'Am Ende wurden {count} Byte beschädigter Daten entfernt.',
    },
    foundPages: {
      // one: Found {count} page and put them back in file order (check the order).
      one: '{count} Seite gefunden und in Dateireihenfolge zurückgesetzt (Reihenfolge prüfen).',
      // other: Found {count} pages and put them back in file order (check the order).
      other: '{count} Seiten gefunden und in Dateireihenfolge zurückgesetzt (Reihenfolge prüfen).',
    },
    // Copied the pages into a new file (bookmarks and form fields could not be kept).
    copiedPages:
      'Die Seiten wurden in eine neue Datei kopiert (Lesezeichen und Formularfelder konnten nicht beibehalten werden).',
    // Wrote a new cross-reference table and file trailer.
    newXref: 'Eine neue Querverweistabelle und ein neuer Dateitrailer wurden geschrieben.',
  },
};

export default repair;
