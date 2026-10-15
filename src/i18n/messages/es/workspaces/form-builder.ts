import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/form-builder.ts). Missing or '' keys fall back to English. */
const formBuilder: DeepPartial<WorkspaceMessages['form-builder']> = {
  // Choose a PDF
  chooseFile: '',
  kinds: {
    // text field
    text: '',
    // checkbox field
    checkbox: '',
    // dropdown field
    dropdown: '',
    // radio field
    radio: '',
  },
  properties: {
    // Field properties
    titleSelected: '',
    // New field defaults
    titleDefaults: '',
    // Field name
    name: '',
    // Automatic unique name
    namePlaceholder: '',
    // Required field
    required: '',
    // Checked by default
    checkedByDefault: '',
    // Default value
    defaultValue: '',
    // Multiline text
    multiline: '',
    // Options (one per line)
    options: '',
    // Field options
    optionsLabel: '',
    // Option {n}
    defaultOption: '',
    // Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.
    help: '',
    // Delete field
    delete: '',
  },
  list: {
    // Form fields
    label: '',
    // {name} — page {page}
    item: '',
  },
  // Save fillable PDF
  save: '',
  // fillable-form
  defaultName: '',
  // Building fillable form…
  building: '',
};

export default formBuilder;
