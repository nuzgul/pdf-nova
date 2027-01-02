import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/fill-form.ts). Missing or '' keys fall back to English. */
const fillForm: DeepPartial<WorkspaceMessages['fill-form']> = {
  // Choose a PDF form
  chooseFile: 'PDF-Formular auswählen',
  // Reading the form…
  reading: 'Formular wird gelesen …',
  noFields: {
    // This is a dynamic (XFA) form
    titleXfa: 'Dies ist ein dynamisches (XFA-)Formular',
    // This PDF has no fillable fields
    title: 'Dieses PDF hat keine ausfüllbaren Felder',
    // XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.
    bodyXfa:
      'XFA-Formulare müssen mit Adobe Acrobat oder Reader ausgefüllt werden. Im Browser lassen sie sich nicht ausfüllen.',
    // You can still type on it: add text boxes, check marks and a signature with Edit PDF.
    body: 'Sie können trotzdem darauf schreiben: Fügen Sie mit PDF-Text bearbeiten Textfelder, Häkchen und eine Signatur hinzu.',
    // Open in Edit PDF
    openEditor: 'In PDF-Text bearbeiten öffnen',
  },
  fields: {
    // Fields
    title: 'Felder',
    count: {
      // one: {count} field
      one: '{count} Feld',
      // other: {count} fields
      other: '{count} Felder',
    },
    // Form fields
    label: 'Formularfelder',
    // Page {page}
    page: 'Seite {page}',
    // Not placed on a page
    unplaced: 'Keiner Seite zugeordnet',
    // (read-only)
    readOnly: '(schreibgeschützt)',
    // Clear
    clear: 'Leeren',
    // {label}: signature field (use Sign PDF) — not filled here.
    signature: '{label}: Signaturfeld (verwenden Sie PDF signieren) – hier nicht ausgefüllt.',
    // {label}: button — not filled here.
    button: '{label}: Schaltfläche – hier nicht ausgefüllt.',
  },
  preview: {
    // Previous page
    previous: 'Vorherige Seite',
    // Next page
    next: 'Nächste Seite',
    // Page {page} of {count}
    pageOf: 'Seite {page} von {count}',
    // Click a field on the page to edit it
    hint: 'Klicken Sie auf ein Feld der Seite, um es zu bearbeiten',
    // Page {page} with the current values
    pageLabel: 'Seite {page} mit den aktuellen Werten',
    // Rendering the form…
    rendering: 'Formular wird dargestellt …',
    // Preview unavailable.
    unavailable: 'Vorschau nicht verfügbar.',
  },
  save: {
    // Save
    title: 'Speichern',
    // Save filled PDF
    button: 'Ausgefülltes PDF speichern',
    // Flatten the form
    flatten: 'Formular verflachen',
    // Makes the answers part of the page so they can’t be changed. Fields are removed.
    flattenHint:
      'Macht die Antworten zum festen Bestandteil der Seite, sodass sie nicht mehr geändert werden können. Felder werden entfernt.',
    // This form also contains an XFA version. It is removed so every PDF app shows the values you enter.
    xfaRemoved:
      'Dieses Formular enthält außerdem eine XFA-Version. Sie wird entfernt, damit jede PDF-App die von Ihnen eingegebenen Werte anzeigt.',
    missing: {
      // one: {count} required field still empty: {names}
      one: '{count} Pflichtfeld noch leer: {names}',
      // other: {count} required fields still empty: {names}
      other: '{count} Pflichtfelder noch leer: {names}',
    },
    // Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.
    note: 'Text wird in Helvetica geschrieben (lateinische Zeichen). Signaturfelder: PDF signieren verwenden.',
    // filled
    suffix: 'ausgefuellt',
  },
  steps: {
    // Filling the form…
    filling: 'Formular wird ausgefüllt …',
    // Filling and flattening…
    fillingFlatten: 'Wird ausgefüllt und verflacht …',
    // Checking the filled form…
    checking: 'Ausgefülltes Formular wird überprüft …',
    // The filled form could not be verified, so it was not saved.
    unverified: 'Das ausgefüllte Formular konnte nicht überprüft werden und wurde daher nicht gespeichert.',
  },
  result: {
    filled: {
      // one: {count} field filled
      one: '{count} Feld ausgefüllt',
      // other: {count} fields filled
      other: '{count} Felder ausgefüllt',
    },
    // flattened
    flattened: 'verflacht',
  },
};

export default fillForm;
