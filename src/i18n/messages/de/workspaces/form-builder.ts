import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/form-builder.ts). Missing or '' keys fall back to English. */
const formBuilder: DeepPartial<WorkspaceMessages['form-builder']> = {
  // Choose a PDF
  chooseFile: 'PDF auswählen',
  kinds: {
    // text field
    text: 'Textfeld',
    // checkbox field
    checkbox: 'Kontrollkästchen',
    // dropdown field
    dropdown: 'Dropdown-Feld',
    // radio field
    radio: 'Optionsfeld',
  },
  properties: {
    // Field properties
    titleSelected: 'Feldeigenschaften',
    // New field defaults
    titleDefaults: 'Standardwerte für neue Felder',
    // Field name
    name: 'Feldname',
    // Automatic unique name
    namePlaceholder: 'Automatisch eindeutiger Name',
    // Required field
    required: 'Pflichtfeld',
    // Checked by default
    checkedByDefault: 'Standardmäßig aktiviert',
    // Default value
    defaultValue: 'Standardwert',
    // Multiline text
    multiline: 'Mehrzeiliger Text',
    // Options (one per line)
    options: 'Optionen (eine pro Zeile)',
    // Field options
    optionsLabel: 'Feldoptionen',
    // Option {n}
    defaultOption: 'Option {n}',
    // Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.
    help: 'Ziehen Sie auf dem PDF, um ein Feld zu platzieren. Ziehen Sie ein vorhandenes Feld, um es zu verschieben. Formularwerte verwenden lateinkompatiblen Text. Optionsfelder erscheinen von oben nach unten; platzieren Sie sie neben vorhandenen Beschriftungen.',
    // Delete field
    delete: 'Feld löschen',
  },
  list: {
    // Form fields
    label: 'Formularfelder',
    // {name} — page {page}
    item: '{name} – Seite {page}',
  },
  // Save fillable PDF
  save: 'Ausfüllbares PDF speichern',
  // fillable-form
  defaultName: 'ausfuellbares-formular',
  // Building fillable form…
  building: 'Ausfüllbares Formular wird erstellt …',
};

export default formBuilder;
