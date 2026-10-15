import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/redact.ts). Missing or '' keys fall back to English. */
const redact: DeepPartial<WorkspaceMessages['redact']> = {
  toolbar: {
    // Clear all marks
    clearAll: 'Borrar todas las marcas',
    // Redact & Download
    apply: 'Censurar y descargar',
    applyPages: {
      // one: Redact {count} page & Download
      one: 'Censurar {count} página y descargar',
      // other: Redact {count} pages & Download
      other: 'Censurar {count} páginas y descargar',
    },
  },
  find: {
    // Find & mark
    title: 'Buscar y marcar',
    // Text to find
    label: 'Texto que buscar',
    // Name, number, phrase…
    placeholder: 'Nombre, número, frase…',
    // Find
    button: 'Buscar',
    // Detect
    detect: 'Detectar',
    presets: {
      // Email addresses
      email: 'Direcciones de correo electrónico',
      // Phone numbers
      phone: 'Números de teléfono',
      // Card numbers
      card: 'Números de tarjeta',
    },
    // “{text}”
    quoted: '«{text}»',
    // {label}: page {page} of {total}…
    searching: '{label}: página {page} de {total}…',
    matches: {
      // one: {count} match
      one: '{count} coincidencia',
      // other: {count} matches
      other: '{count} coincidencias',
    },
    // Matches
    listLabel: 'Coincidencias',
    // Select none
    selectNone: 'No seleccionar nada',
    // Select all
    selectAll: 'Seleccionar todo',
    // Nothing found in the PDF’s text. Scanned pages have no text: draw boxes on them instead.
    nothingFound:
      'No se ha encontrado nada en el texto del PDF. Las páginas escaneadas no tienen texto: dibuje recuadros en ellas.',
    // Page {page}
    matchPage: 'Página {page}',
    markMatches: {
      // one: Mark {count} match
      one: 'Marcar {count} coincidencia',
      // other: Mark {count} matches
      other: 'Marcar {count} coincidencias',
    },
    // Mark selected
    markSelected: 'Marcar la selección',
    // Dismiss
    dismiss: 'Descartar',
    // Check every match on the page before redacting. You can also drag on the page to mark any area.
    hint: 'Compruebe todas las coincidencias de la página antes de censurar. También puede arrastrar sobre la página para marcar cualquier área.',
  },
  page: {
    // Choose a PDF
    choose: 'Elegir un PDF',
    // Opening PDF…
    opening: 'Abriendo el PDF…',
    // Drag on the page to mark an area
    dragHint: 'Arrastre sobre la página para marcar un área',
    // Page {page}: drag to mark an area for redaction
    stage: 'Página {page}: arrastre para marcar un área que censurar',
    // Remove mark {number}
    removeMark: 'Quitar la marca {number}',
    // Remove mark {number} ({label})
    removeMarkNamed: 'Quitar la marca {number} ({label})',
  },
  apply: {
    // Apply
    title: 'Aplicar',
    // Pages with marks are rebuilt as images with the marked areas painted black, so the text, images and drawings under them are deleted from the file. Their remaining text stops being selectable (run OCR PDF afterwards if you need it searchable). Other pages are not changed.
    explain:
      'Las páginas con marcas se reconstruyen como imágenes con las áreas marcadas pintadas de negro, de modo que el texto, las imágenes y los dibujos que hay debajo se eliminan del archivo. El texto restante de esas páginas deja de poder seleccionarse (ejecute después OCR de PDF si necesita que sea buscable). Las demás páginas no se modifican.',
    // Quality of redacted pages
    quality: 'Calidad de las páginas censuradas',
    // Resolution
    resolution: 'Resolución',
    // {value} DPI
    dpi: '{value} ppp',
    // Remove title, author and other properties
    removeMetadata: 'Quitar el título, el autor y otras propiedades',
    // Bookmarks, attachments, form fields and scripts are always removed.
    removeMetadataHint:
      'Los marcadores, los archivos adjuntos, los campos de formulario y los scripts se eliminan siempre.',
  },
  steps: {
    // Mark at least one area to redact.
    noMarks: 'Marque al menos un área que censurar.',
    // Flattening page {page} ({index} of {total})…
    flattening: 'Aplanando la página {page} ({index} de {total})…',
    // Rebuilding the document…
    rebuilding: 'Reconstruyendo el documento…',
    // Checking that nothing is left…
    checking: 'Comprobando que no queda nada…',
    // The redacted file could not be verified, so it was not saved.
    verifyFailed: 'No se ha podido verificar el archivo censurado, así que no se ha guardado.',
    // Text was still found on a redacted page, so the file was not saved.
    textLeft: 'Todavía se ha encontrado texto en una página censurada, así que no se ha guardado el archivo.',
    redactedDetail: {
      // one: {count} page redacted
      one: '{count} página censurada',
      // other: {count} pages redacted
      other: '{count} páginas censuradas',
    },
  },
  result: {
    // Redacted and verified
    title: 'Censurado y verificado',
    verified: {
      // one: No text remains on the redacted {count} page.
      one: 'No queda texto en {count} página censurada.',
      // other: No text remains on the redacted {count} pages.
      other: 'No queda texto en {count} páginas censuradas.',
    },
    leftover: {
      // one: “{value}” still appears on page {pages} (not marked).
      one: '«{value}» sigue apareciendo en la página {pages} (sin marcar).',
      // other: “{value}” still appears on pages {pages} (not marked).
      other: '«{value}» sigue apareciendo en las páginas {pages} (sin marcar).',
    },
  },
  marks: {
    // Marks ({count})
    title: 'Marcas ({count})',
    // No areas marked yet.
    empty: 'Aún no hay áreas marcadas.',
    // Marked areas
    listLabel: 'Áreas marcadas',
    // Area {number}
    area: 'Área {number}',
    // Page {page} · {label}
    row: 'Página {page} · {label}',
    // Remove
    remove: 'Quitar',
    // Remove mark on page {page}
    removeOnPage: 'Quitar la marca de la página {page}',
    // Remove mark on page {page} ({label})
    removeOnPageNamed: 'Quitar la marca de la página {page} ({label})',
  },
};

export default redact;
