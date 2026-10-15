import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/fill-form.ts). Missing or '' keys fall back to English. */
const fillForm: DeepPartial<WorkspaceMessages['fill-form']> = {
  // Choose a PDF form
  chooseFile: 'Scegli un modulo PDF',
  // Reading the form…
  reading: 'Lettura del modulo in corso…',
  noFields: {
    // This is a dynamic (XFA) form
    titleXfa: 'Questo è un modulo dinamico (XFA)',
    // This PDF has no fillable fields
    title: 'Questo PDF non ha campi compilabili',
    // XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.
    bodyXfa:
      'I moduli XFA richiedono Adobe Acrobat o Reader per essere compilati. Non possono essere compilati nel browser.',
    // You can still type on it: add text boxes, check marks and a signature with Edit PDF.
    body: 'Puoi comunque scriverci sopra: aggiungi caselle di testo, segni di spunta e una firma con Modifica testo PDF.',
    // Open in Edit PDF
    openEditor: 'Apri in Modifica testo PDF',
  },
  fields: {
    // Fields
    title: 'Campi',
    count: {
      // one: {count} field
      one: '{count} campo',
      // other: {count} fields
      other: '{count} campi',
    },
    // Form fields
    label: 'Campi del modulo',
    // Page {page}
    page: 'Pagina {page}',
    // Not placed on a page
    unplaced: 'Non posizionato su una pagina',
    // (read-only)
    readOnly: '(sola lettura)',
    // Clear
    clear: 'Cancella',
    // {label}: signature field (use Sign PDF) — not filled here.
    signature: '{label}: campo firma (usa Firma PDF) — non compilato qui.',
    // {label}: button — not filled here.
    button: '{label}: pulsante — non compilato qui.',
  },
  preview: {
    // Previous page
    previous: 'Pagina precedente',
    // Next page
    next: 'Pagina successiva',
    // Page {page} of {count}
    pageOf: 'Pagina {page} di {count}',
    // Click a field on the page to edit it
    hint: 'Clicca su un campo nella pagina per modificarlo',
    // Page {page} with the current values
    pageLabel: 'Pagina {page} con i valori attuali',
    // Rendering the form…
    rendering: 'Rendering del modulo in corso…',
    // Preview unavailable.
    unavailable: 'Anteprima non disponibile.',
  },
  save: {
    // Save
    title: 'Salva',
    // Save filled PDF
    button: 'Salva il PDF compilato',
    // Flatten the form
    flatten: 'Appiattisci il modulo',
    // Makes the answers part of the page so they can’t be changed. Fields are removed.
    flattenHint:
      'Le risposte diventano parte della pagina e non possono più essere modificate. I campi vengono rimossi.',
    // This form also contains an XFA version. It is removed so every PDF app shows the values you enter.
    xfaRemoved:
      'Questo modulo contiene anche una versione XFA. Viene rimossa in modo che ogni app PDF mostri i valori che inserisci.',
    missing: {
      // one: {count} required field still empty: {names}
      one: '{count} campo obbligatorio ancora vuoto: {names}',
      // other: {count} required fields still empty: {names}
      other: '{count} campi obbligatori ancora vuoti: {names}',
    },
    // Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.
    note: 'Il testo viene scritto in Helvetica (caratteri latini). Campi firma: usa Firma PDF.',
    // filled
    suffix: 'compilato',
  },
  steps: {
    // Filling the form…
    filling: 'Compilazione del modulo in corso…',
    // Filling and flattening…
    fillingFlatten: 'Compilazione e appiattimento in corso…',
    // Checking the filled form…
    checking: 'Verifica del modulo compilato in corso…',
    // The filled form could not be verified, so it was not saved.
    unverified: 'Non è stato possibile verificare il modulo compilato, quindi non è stato salvato.',
  },
  result: {
    filled: {
      // one: {count} field filled
      one: '{count} campo compilato',
      // other: {count} fields filled
      other: '{count} campi compilati',
    },
    // flattened
    flattened: 'appiattito',
  },
};

export default fillForm;
