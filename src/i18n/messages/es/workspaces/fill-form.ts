import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/fill-form.ts). Missing or '' keys fall back to English. */
const fillForm: DeepPartial<WorkspaceMessages['fill-form']> = {
  // Choose a PDF form
  chooseFile: 'Elegir un formulario PDF',
  // Reading the form…
  reading: 'Leyendo el formulario…',
  noFields: {
    // This is a dynamic (XFA) form
    titleXfa: 'Este es un formulario dinámico (XFA)',
    // This PDF has no fillable fields
    title: 'Este PDF no tiene campos rellenables',
    // XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.
    bodyXfa:
      'Los formularios XFA necesitan Adobe Acrobat o Reader para rellenarse. No se pueden rellenar en el navegador.',
    // You can still type on it: add text boxes, check marks and a signature with Edit PDF.
    body: 'Aun así puede escribir en él: añada cuadros de texto, marcas de verificación y una firma con el editor de PDF.',
    // Open in Edit PDF
    openEditor: 'Abrir en el editor de PDF',
  },
  fields: {
    // Fields
    title: 'Campos',
    count: {
      // one: {count} field
      one: '{count} campo',
      // other: {count} fields
      other: '{count} campos',
    },
    // Form fields
    label: 'Campos del formulario',
    // Page {page}
    page: 'Página {page}',
    // Not placed on a page
    unplaced: 'Sin colocar en una página',
    // (read-only)
    readOnly: '(solo lectura)',
    // Clear
    clear: 'Borrar',
    // {label}: signature field (use Sign PDF) — not filled here.
    signature: '{label}: campo de firma (use Firmar PDF); no se rellena aquí.',
    // {label}: button — not filled here.
    button: '{label}: botón; no se rellena aquí.',
  },
  preview: {
    // Previous page
    previous: 'Página anterior',
    // Next page
    next: 'Página siguiente',
    // Page {page} of {count}
    pageOf: 'Página {page} de {count}',
    // Click a field on the page to edit it
    hint: 'Haga clic en un campo de la página para editarlo',
    // Page {page} with the current values
    pageLabel: 'Página {page} con los valores actuales',
    // Rendering the form…
    rendering: 'Renderizando el formulario…',
    // Preview unavailable.
    unavailable: 'Vista previa no disponible.',
  },
  save: {
    // Save
    title: 'Guardar',
    // Save filled PDF
    button: 'Guardar PDF rellenado',
    // Flatten the form
    flatten: 'Aplanar el formulario',
    // Makes the answers part of the page so they can’t be changed. Fields are removed.
    flattenHint:
      'Hace que las respuestas pasen a formar parte de la página para que no puedan modificarse. Se eliminan los campos.',
    // This form also contains an XFA version. It is removed so every PDF app shows the values you enter.
    xfaRemoved:
      'Este formulario también contiene una versión XFA. Se elimina para que todas las aplicaciones de PDF muestren los valores que introduzca.',
    missing: {
      // one: {count} required field still empty: {names}
      one: 'Aún hay {count} campo obligatorio vacío: {names}',
      // other: {count} required fields still empty: {names}
      other: 'Aún hay {count} campos obligatorios vacíos: {names}',
    },
    // Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.
    note: 'El texto se escribe en Helvetica (caracteres latinos). Campos de firma: use Firmar PDF.',
    // filled
    suffix: 'rellenado',
  },
  steps: {
    // Filling the form…
    filling: 'Rellenando el formulario…',
    // Filling and flattening…
    fillingFlatten: 'Rellenando y aplanando…',
    // Checking the filled form…
    checking: 'Comprobando el formulario rellenado…',
    // The filled form could not be verified, so it was not saved.
    unverified: 'No se ha podido verificar el formulario rellenado, así que no se ha guardado.',
  },
  result: {
    filled: {
      // one: {count} field filled
      one: '{count} campo rellenado',
      // other: {count} fields filled
      other: '{count} campos rellenados',
    },
    // flattened
    flattened: 'aplanado',
  },
};

export default fillForm;
