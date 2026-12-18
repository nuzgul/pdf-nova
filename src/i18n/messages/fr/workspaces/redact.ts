import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: 'Effacer toutes les marques',
    // Redact & Download
    apply: 'Caviarder et télécharger',
    applyPages: {
      // one: Redact {count} page & Download
      one: 'Caviarder {count} page et télécharger',
      // other: Redact {count} pages & Download
      other: 'Caviarder {count} pages et télécharger',
    },
  },
  find: {
    // Find & mark
    title: 'Rechercher et marquer',
    // Text to find
    label: 'Texte à rechercher',
    // Name, number, phrase…
    placeholder: 'Nom, numéro, expression…',
    // Find
    button: 'Rechercher',
    // Detect
    detect: 'Détecter',
    presets: {
      // Email addresses
      email: 'Adresses e-mail',
      // Phone numbers
      phone: 'Numéros de téléphone',
      // Card numbers
      card: 'Numéros de carte',
    },
    // “{text}”
    quoted: '« {text} »',
    // {label}: page {page} of {total}…
    searching: '{label} : page {page} sur {total}…',
    matches: {
      // one: {count} match
      one: '{count} résultat',
      // other: {count} matches
      other: '{count} résultats',
    },
    // Matches
    listLabel: 'Résultats',
    // Select none
    selectNone: 'Tout désélectionner',
    // Select all
    selectAll: 'Tout sélectionner',
    // Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.
    nothingFound:
      'Rien trouvé dans le texte du PDF. Les pages numérisées n’ont pas de texte : tracez plutôt des cadres dessus.',
    // Page {page}
    matchPage: 'Page {page}',
    markMatches: {
      // one: Mark {count} match
      one: 'Marquer {count} résultat',
      // other: Mark {count} matches
      other: 'Marquer {count} résultats',
    },
    // Mark selected
    markSelected: 'Marquer la sélection',
    // Dismiss
    dismiss: 'Ignorer',
    // Check every match on the page before redacting. You can also drag on the page to mark any area.
    hint: 'Vérifiez chaque résultat sur la page avant de caviarder. Vous pouvez aussi faire glisser sur la page pour marquer n’importe quelle zone.',
  },
  page: {
    // Choose a PDF
    choose: 'Choisir un PDF',
    // Opening PDF…
    opening: 'Ouverture du PDF…',
    // Drag on the page to mark an area
    dragHint: 'Faites glisser sur la page pour marquer une zone',
    // Page {page}: drag to mark an area for redaction
    stage: 'Page {page} : faites glisser pour marquer une zone à caviarder',
    // Remove mark {number}
    removeMark: 'Retirer la marque {number}',
    // Remove mark {number} ({label})
    removeMarkNamed: 'Retirer la marque {number} ({label})',
  },
  apply: {
    // Apply
    title: 'Appliquer',
    // Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.
    explain:
      'Les pages comportant des marques sont reconstruites sous forme d’images dont les zones marquées sont peintes en noir : le texte, les images et les dessins qui s’y trouvent sont ainsi supprimés du fichier. Le texte restant de ces pages n’est plus sélectionnable (lancez ensuite OCR PDF si vous avez besoin qu’il soit interrogeable). Les autres pages ne sont pas modifiées.',
    // Quality of redacted pages
    quality: 'Qualité des pages caviardées',
    // Resolution
    resolution: 'Résolution',
    // {value} DPI
    dpi: '{value} DPI',
    // Remove title, author and other properties
    removeMetadata: 'Supprimer le titre, l’auteur et les autres propriétés',
    // Bookmarks, attachments, form fields and scripts are always removed.
    removeMetadataHint:
      'Les signets, pièces jointes, champs de formulaire et scripts sont toujours supprimés.',
  },
  steps: {
    // Mark at least one area to redact.
    noMarks: 'Marquez au moins une zone à caviarder.',
    // Flattening page {page} ({index} of {total})…
    flattening: 'Aplatissement de la page {page} ({index} sur {total})…',
    // Rebuilding the document…
    rebuilding: 'Reconstruction du document…',
    // Checking that nothing is left…
    checking: 'Vérification qu’il ne reste rien…',
    // The redacted file could not be verified, so it was not saved.
    verifyFailed: 'Le fichier caviardé n’a pas pu être vérifié ; il n’a donc pas été enregistré.',
    // Text was still found on a redacted page, so the file was not saved.
    textLeft: 'Du texte a encore été trouvé sur une page caviardée ; le fichier n’a donc pas été enregistré.',
    redactedDetail: {
      // one: {count} page redacted
      one: '{count} page caviardée',
      // other: {count} pages redacted
      other: '{count} pages caviardées',
    },
  },
  result: {
    // Redacted and verified
    title: 'Caviardé et vérifié',
    verified: {
      // one: No text remains on the redacted {count} page.
      one: 'Aucun texte ne subsiste sur la page caviardée.',
      // other: No text remains on the redacted {count} pages.
      other: 'Aucun texte ne subsiste sur les {count} pages caviardées.',
    },
    leftover: {
      // one: “{value}” still appears on page {pages} (not marked).
      one: '« {value} » apparaît encore à la page {pages} (non marqué).',
      // other: “{value}” still appears on pages {pages} (not marked).
      other: '« {value} » apparaît encore aux pages {pages} (non marqué).',
    },
  },
  marks: {
    // Marks ({count})
    title: 'Marques ({count})',
    // No areas marked yet.
    empty: 'Aucune zone marquée pour l’instant.',
    // Marked areas
    listLabel: 'Zones marquées',
    // Area {number}
    area: 'Zone {number}',
    // Page {page} · {label}
    row: 'Page {page} · {label}',
    // Remove
    remove: 'Retirer',
    // Remove mark on page {page}
    removeOnPage: 'Retirer la marque de la page {page}',
    // Remove mark on page {page} ({label})
    removeOnPageNamed: 'Retirer la marque de la page {page} ({label})',
  },
};

export default redact;
