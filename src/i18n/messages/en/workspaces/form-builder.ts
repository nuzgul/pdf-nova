/**
 * PDF Form Builder workspace (src/features/forms). "Select & Move", Undo, Redo and the zoom buttons are the
 * editor's (`editor.tools`, `editor.toolbar`), the page list and editing surface too (`editor.pages`,
 * `editor.stage`): they are not repeated here.
 */
const formBuilder = {
  chooseFile: 'Choose a PDF',

  /**
   * Buttons that choose the kind of field to draw. Lower case: the accessible name is the text itself and the
   * first letter is capitalised by the page style.
   */
  kinds: {
    text: 'text field',
    checkbox: 'checkbox field',
    dropdown: 'dropdown field',
    radio: 'radio field',
  },

  /** Right panel. */
  properties: {
    /** Panel title while a field is selected / when none is (settings for the next field). */
    titleSelected: 'Field properties',
    titleDefaults: 'New field defaults',
    name: 'Field name',
    namePlaceholder: 'Automatic unique name',
    required: 'Required field',
    checkedByDefault: 'Checked by default',
    defaultValue: 'Default value',
    multiline: 'Multiline text',
    options: 'Options (one per line)',
    /** aria-label of the options text area. */
    optionsLabel: 'Field options',
    /** The first two options a new dropdown or radio group starts with, editable. {n} is 1 or 2. */
    defaultOption: 'Option {n}',
    help: 'Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.',
    delete: 'Delete field',
  },

  /** List of the fields added. */
  list: {
    /** aria-label of the list. */
    label: 'Form fields',
    /** One entry: {name} is the field's name, {page} its page number. */
    item: '{name} — page {page}',
  },

  /** Save. */
  save: 'Save fillable PDF',
  /** File name of the saved PDF (without .pdf). */
  defaultName: 'fillable-form',
  building: 'Building fillable form…',
};

export default formBuilder;
