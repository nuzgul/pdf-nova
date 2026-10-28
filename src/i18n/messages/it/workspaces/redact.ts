import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: 'Cancella tutti i segni',
    // Redact & Download
    apply: 'Oscura e scarica',
    applyPages: {
      // one: Redact {count} page & Download
      one: 'Oscura {count} pagina e scarica',
      // other: Redact {count} pages & Download
      other: 'Oscura {count} pagine e scarica',
    },
  },
  find: {
    // Find & mark
    title: 'Trova e segna',
    // Text to find
    label: 'Testo da cercare',
    // Name, number, phrase…
    placeholder: 'Nome, numero, frase…',
    // Find
    button: 'Trova',
    // Detect
    detect: 'Rileva',
    presets: {
      // Email addresses
      email: 'Indirizzi email',
      // Phone numbers
      phone: 'Numeri di telefono',
      // Card numbers
      card: 'Numeri di carta',
    },
    // “{text}”
    quoted: '“{text}”',
    // {label}: page {page} of {total}…
    searching: '{label}: pagina {page} di {total}…',
    matches: {
      // one: {count} match
      one: '{count} corrispondenza',
      // other: {count} matches
      other: '{count} corrispondenze',
    },
    // Matches
    listLabel: 'Corrispondenze',
    // Select none
    selectNone: 'Deseleziona tutto',
    // Select all
    selectAll: 'Seleziona tutto',
    // Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.
    nothingFound:
      'Non è stato trovato nulla nel testo del PDF. Le pagine scansionate non hanno testo: disegna invece dei riquadri su di esse.',
    // Page {page}
    matchPage: 'Pagina {page}',
    markMatches: {
      // one: Mark {count} match
      one: 'Segna {count} corrispondenza',
      // other: Mark {count} matches
      other: 'Segna {count} corrispondenze',
    },
    // Mark selected
    markSelected: 'Segna le selezionate',
    // Dismiss
    dismiss: 'Chiudi',
    // Check every match on the page before redacting. You can also drag on the page to mark any area.
    hint: 'Controlla ogni corrispondenza nella pagina prima di oscurare. Puoi anche trascinare sulla pagina per segnare un’area qualsiasi.',
  },
  page: {
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Opening PDF…
    opening: 'Apertura del PDF in corso…',
    // Drag on the page to mark an area
    dragHint: 'Trascina sulla pagina per segnare un’area',
    // Page {page}: drag to mark an area for redaction
    stage: 'Pagina {page}: trascina per segnare un’area da oscurare',
    // Remove mark {number}
    removeMark: 'Rimuovi il segno {number}',
    // Remove mark {number} ({label})
    removeMarkNamed: 'Rimuovi il segno {number} ({label})',
  },
  apply: {
    // Apply
    title: 'Applica',
    // Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.
    explain:
      'Le pagine con segni vengono ricostruite come immagini con le aree segnate dipinte di nero, quindi il testo, le immagini e i disegni sottostanti vengono eliminati dal file. Il testo restante di quelle pagine non è più selezionabile (esegui poi OCR PDF se ti serve ricercabile). Le altre pagine non vengono modificate.',
    // Quality of redacted pages
    quality: 'Qualità delle pagine oscurate',
    // Resolution
    resolution: 'Risoluzione',
    // {value} DPI
    dpi: '{value} DPI',
    // Remove title, author and other properties
    removeMetadata: 'Rimuovi titolo, autore e altre proprietà',
    // Bookmarks, attachments, form fields and scripts are always removed.
    removeMetadataHint: 'Segnalibri, allegati, campi modulo e script vengono sempre rimossi.',
  },
  steps: {
    // Mark at least one area to redact.
    noMarks: 'Segna almeno un’area da oscurare.',
    // Flattening page {page} ({index} of {total})…
    flattening: 'Appiattimento della pagina {page} ({index} di {total})…',
    // Rebuilding the document…
    rebuilding: 'Ricostruzione del documento in corso…',
    // Checking that nothing is left…
    checking: 'Verifica che non sia rimasto nulla…',
    // The redacted file could not be verified, so it was not saved.
    verifyFailed: 'Non è stato possibile verificare il file oscurato, quindi non è stato salvato.',
    // Text was still found on a redacted page, so the file was not saved.
    textLeft: 'Su una pagina oscurata è stato trovato ancora del testo, quindi il file non è stato salvato.',
    redactedDetail: {
      // one: {count} page redacted
      one: '{count} pagina oscurata',
      // other: {count} pages redacted
      other: '{count} pagine oscurate',
    },
  },
  result: {
    // Redacted and verified
    title: 'Oscurato e verificato',
    verified: {
      // one: No text remains on the redacted {count} page.
      one: 'Nessun testo rimane nella {count} pagina oscurata.',
      // other: No text remains on the redacted {count} pages.
      other: 'Nessun testo rimane nelle {count} pagine oscurate.',
    },
    leftover: {
      // one: “{value}” still appears on page {pages} (not marked).
      one: '“{value}” compare ancora a pagina {pages} (non segnata).',
      // other: “{value}” still appears on pages {pages} (not marked).
      other: '“{value}” compare ancora nelle pagine {pages} (non segnate).',
    },
  },
  marks: {
    // Marks ({count})
    title: 'Segni ({count})',
    // No areas marked yet.
    empty: 'Nessuna area ancora segnata.',
    // Marked areas
    listLabel: 'Aree segnate',
    // Area {number}
    area: 'Area {number}',
    // Page {page} · {label}
    row: 'Pagina {page} · {label}',
    // Remove
    remove: 'Rimuovi',
    // Remove mark on page {page}
    removeOnPage: 'Rimuovi il segno a pagina {page}',
    // Remove mark on page {page} ({label})
    removeOnPageNamed: 'Rimuovi il segno a pagina {page} ({label})',
  },
};

export default redact;
