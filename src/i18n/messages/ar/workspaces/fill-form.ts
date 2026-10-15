import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** ar: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/fill-form.ts). Missing or '' keys fall back to English. */
const fillForm: DeepPartial<WorkspaceMessages['fill-form']> = {
  // Choose a PDF form
  chooseFile: '',
  // Reading the form…
  reading: '',
  noFields: {
    // This is a dynamic (XFA) form
    titleXfa: '',
    // This PDF has no fillable fields
    title: '',
    // XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.
    bodyXfa: '',
    // You can still type on it: add text boxes, check marks and a signature with Edit PDF.
    body: '',
    // Open in Edit PDF
    openEditor: '',
  },
  fields: {
    // Fields
    title: '',
    count: {
      // zero: {count} fields
      zero: '',
      // one: {count} field
      one: '',
      // two: {count} fields
      two: '',
      // few: {count} fields
      few: '',
      // many: {count} fields
      many: '',
      // other: {count} fields
      other: '',
    },
    // Form fields
    label: '',
    // Page {page}
    page: '',
    // Not placed on a page
    unplaced: '',
    // (read-only)
    readOnly: '',
    // Clear
    clear: '',
    // {label}: signature field (use Sign PDF) — not filled here.
    signature: '',
    // {label}: button — not filled here.
    button: '',
  },
  preview: {
    // Previous page
    previous: '',
    // Next page
    next: '',
    // Page {page} of {count}
    pageOf: '',
    // Click a field on the page to edit it
    hint: '',
    // Page {page} with the current values
    pageLabel: '',
    // Rendering the form…
    rendering: '',
    // Preview unavailable.
    unavailable: '',
  },
  save: {
    // Save
    title: '',
    // Save filled PDF
    button: '',
    // Flatten the form
    flatten: '',
    // Makes the answers part of the page so they can’t be changed. Fields are removed.
    flattenHint: '',
    // This form also contains an XFA version. It is removed so every PDF app shows the values you enter.
    xfaRemoved: '',
    missing: {
      // zero: {count} required fields still empty: {names}
      zero: '',
      // one: {count} required field still empty: {names}
      one: '',
      // two: {count} required fields still empty: {names}
      two: '',
      // few: {count} required fields still empty: {names}
      few: '',
      // many: {count} required fields still empty: {names}
      many: '',
      // other: {count} required fields still empty: {names}
      other: '',
    },
    // Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.
    note: '',
    // filled
    suffix: '',
  },
  steps: {
    // Filling the form…
    filling: '',
    // Filling and flattening…
    fillingFlatten: '',
    // Checking the filled form…
    checking: '',
    // The filled form could not be verified, so it was not saved.
    unverified: '',
  },
  result: {
    filled: {
      // zero: {count} fields filled
      zero: '',
      // one: {count} field filled
      one: '',
      // two: {count} fields filled
      two: '',
      // few: {count} fields filled
      few: '',
      // many: {count} fields filled
      many: '',
      // other: {count} fields filled
      other: '',
    },
    // flattened
    flattened: '',
  },
};

export default fillForm;
