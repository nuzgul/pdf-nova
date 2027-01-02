import type { Plural } from '@/i18n/format';

/**
 * Fill PDF Form workspace (src/features/forms). Tool names in sentences ("Sign PDF") and in links ("Edit PDF")
 * should match the tool names of the language (src/i18n/messages/<locale>/tools). Form field names, labels and
 * options come from the PDF and are shown as they are.
 */
const fillForm = {
  chooseFile: 'Choose a PDF form',
  reading: 'Reading the form…',

  /** Document with no fillable fields. */
  noFields: {
    titleXfa: 'This is a dynamic (XFA) form',
    title: 'This PDF has no fillable fields',
    bodyXfa: 'XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.',
    body: 'You can still type on it: add text boxes, check marks and a signature with Edit PDF.',
    /** Link to the editor. */
    openEditor: 'Open in Edit PDF',
  },

  /** Left panel: the form's fields. */
  fields: {
    title: 'Fields',
    /** Badge with the number of fields. */
    count: { one: '{count} field', other: '{count} fields' } as Plural,
    /** aria-label of the form. */
    label: 'Form fields',
    /** Heading of the fields on one page. {page} is a page number. */
    page: 'Page {page}',
    unplaced: 'Not placed on a page',
    /** After the label of a field that cannot be changed. */
    readOnly: '(read-only)',
    clear: 'Clear',
    /** {label} is the field's label. */
    signature: '{label}: signature field (use Sign PDF) — not filled here.',
    button: '{label}: button — not filled here.',
  },

  /** Centre: page preview. */
  preview: {
    previous: 'Previous page',
    next: 'Next page',
    /** {page} is the current page, {count} the number of pages. */
    pageOf: 'Page {page} of {count}',
    hint: 'Click a field on the page to edit it',
    /** Accessible name of the page picture. {page} is a page number. */
    pageLabel: 'Page {page} with the current values',
    rendering: 'Rendering the form…',
    unavailable: 'Preview unavailable.',
  },

  /** Right panel. */
  save: {
    title: 'Save',
    button: 'Save filled PDF',
    flatten: 'Flatten the form',
    flattenHint: 'Makes the answers part of the page so they can’t be changed. Fields are removed.',
    xfaRemoved:
      'This form also contains an XFA version. It is removed so every PDF app shows the values you enter.',
    /** {names} are the first three labels, separated by commas, followed by "…" when there are more. */
    missing: {
      one: '{count} required field still empty: {names}',
      other: '{count} required fields still empty: {names}',
    } as Plural,
    note: 'Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.',
    /** Added to the file name: "application_filled.pdf". Use letters without spaces. */
    suffix: 'filled',
  },

  /** Progress, result and errors. */
  steps: {
    filling: 'Filling the form…',
    fillingFlatten: 'Filling and flattening…',
    checking: 'Checking the filled form…',
    unverified: 'The filled form could not be verified, so it was not saved.',
  },
  /** Under the file in the result card. */
  result: {
    filled: { one: '{count} field filled', other: '{count} fields filled' } as Plural,
    flattened: 'flattened',
  },
};

export default fillForm;
