import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/repair.ts). Missing or '' keys fall back to English. */
const repair: DeepPartial<WorkspaceMessages['repair']> = {
  // Choose a damaged PDF
  choose: 'Choisir un PDF endommagé',
  // Repair PDF
  button: 'Réparer le PDF',
  steps: {
    // Reading the file and rebuilding its structure…
    repairing: 'Lecture du fichier et reconstruction de sa structure…',
  },
  status: {
    // This file can’t be opened as it is.
    invalid: 'Ce fichier ne peut pas être ouvert en l’état.',
    // This PDF is password-protected.
    encrypted: 'Ce PDF est protégé par mot de passe.',
    // This PDF opens, but it may still have structural problems.
    ready: 'Ce PDF s’ouvre, mais il peut encore présenter des problèmes de structure.',
    // Checking the file…
    checking: 'Vérification du fichier…',
    // Unlock it first with its password, then repair the unlocked copy.
    encryptedHint: 'Déverrouillez-le d’abord avec son mot de passe, puis réparez la copie déverrouillée.',
    // Repair rebuilds the file’s structure and tells you what it found. Nothing is uploaded.
    hint: 'La réparation reconstruit la structure du fichier et vous indique ce qu’elle a trouvé. Rien n’est envoyé.',
  },
  // Recovered pages
  recovered: 'Pages récupérées',
  panel: {
    // Repair report
    title: 'Rapport de réparation',
    // Found
    found: 'Constats',
    // No structural problems. The file was rewritten cleanly.
    noProblems: 'Aucun problème de structure. Le fichier a été réécrit proprement.',
    // Problems found
    problemsLabel: 'Problèmes constatés',
    // Done
    done: 'Réparations',
    // Repairs made
    repairsLabel: 'Réparations effectuées',
    resultTitle: {
      // one: {count} page recovered
      one: '{count} page récupérée',
      // other: {count} pages recovered
      other: '{count} pages récupérées',
    },
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // Fixes wrong or missing cross-reference data, cut-off endings, junk before the header and lost page lists. Content that is missing from the file can’t be brought back.
    hint: 'Corrige les données de références croisées erronées ou manquantes, les fins de fichier tronquées, les données parasites avant l’en-tête et les listes de pages perdues. Le contenu absent du fichier ne peut pas être restauré.',
  },
  report: {
    // The PDF header is missing.
    headerMissing: 'L’en-tête du PDF est manquant.',
    headerJunk: {
      // one: There are {count} bytes of unexpected data before the PDF header.
      one: 'Il y a {count} octet de données inattendues avant l’en-tête du PDF.',
      // other: There are {count} bytes of unexpected data before the PDF header.
      other: 'Il y a {count} octets de données inattendues avant l’en-tête du PDF.',
    },
    // The end of the file is missing (it may have been cut off).
    endMissing: 'La fin du fichier est manquante (il a peut-être été tronqué).',
    // The cross-reference pointer is missing.
    xrefPointerMissing: 'Le pointeur de la table de références croisées est manquant.',
    // The cross-reference table points to the wrong place, so readers cannot find the objects.
    xrefWrongPlace:
      'La table de références croisées pointe au mauvais endroit : les lecteurs ne peuvent pas retrouver les objets.',
    // Some cross-reference entries point to the wrong place.
    xrefEntriesWrong: 'Certaines entrées de la table de références croisées pointent au mauvais endroit.',
    // The end of the file is damaged.
    endDamaged: 'La fin du fichier est endommagée.',
    // The list of pages is missing.
    pageListMissing: 'La liste des pages est manquante.',
    // Removed the data before the header.
    removedHeaderData: 'Données situées avant l’en-tête supprimées.',
    removedEndData: {
      // one: Removed {count} bytes of damaged data at the end.
      one: '{count} octet de données endommagées supprimé à la fin du fichier.',
      // other: Removed {count} bytes of damaged data at the end.
      other: '{count} octets de données endommagées supprimés à la fin du fichier.',
    },
    foundPages: {
      // one: Found {count} page and put them back in file order (check the order).
      one: '{count} page retrouvée et remise dans l’ordre du fichier (vérifiez l’ordre).',
      // other: Found {count} pages and put them back in file order (check the order).
      other: '{count} pages retrouvées et remises dans l’ordre du fichier (vérifiez l’ordre).',
    },
    // Copied the pages into a new file (bookmarks and form fields could not be kept).
    copiedPages:
      'Pages copiées dans un nouveau fichier (les signets et les champs de formulaire n’ont pas pu être conservés).',
    // Wrote a new cross-reference table and file trailer.
    newXref: 'Nouvelle table de références croisées et nouveau pied de fichier écrits.',
  },
};

export default repair;
