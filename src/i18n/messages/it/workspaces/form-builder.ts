import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/form-builder.ts). Missing or '' keys fall back to English. */
const formBuilder: DeepPartial<WorkspaceMessages['form-builder']> = {
  // Choose a PDF
  chooseFile: 'Scegli un PDF',
  kinds: {
    // text field
    text: 'campo di testo',
    // checkbox field
    checkbox: 'casella di controllo',
    // dropdown field
    dropdown: 'elenco a discesa',
    // radio field
    radio: 'pulsanti di opzione',
  },
  properties: {
    // Field properties
    titleSelected: 'Proprietà del campo',
    // New field defaults
    titleDefaults: 'Valori predefiniti dei nuovi campi',
    // Field name
    name: 'Nome del campo',
    // Automatic unique name
    namePlaceholder: 'Nome univoco automatico',
    // Required field
    required: 'Campo obbligatorio',
    // Checked by default
    checkedByDefault: 'Selezionato per impostazione predefinita',
    // Default value
    defaultValue: 'Valore predefinito',
    // Multiline text
    multiline: 'Testo su più righe',
    // Options (one per line)
    options: 'Opzioni (una per riga)',
    // Field options
    optionsLabel: 'Opzioni del campo',
    // Option {n}
    defaultOption: 'Opzione {n}',
    // Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.
    help: 'Trascina sul PDF per posizionare un campo. Trascina un campo esistente per spostarlo. I valori del modulo usano testo compatibile con l’alfabeto latino. Le opzioni dei pulsanti di opzione compaiono dall’alto verso il basso: posizionale accanto alle etichette esistenti.',
    // Delete field
    delete: 'Elimina campo',
  },
  list: {
    // Form fields
    label: 'Campi del modulo',
    // {name} — page {page}
    item: '{name} — pagina {page}',
  },
  // Save fillable PDF
  save: 'Salva PDF compilabile',
  // fillable-form
  defaultName: 'modulo-compilabile',
  // Building fillable form…
  building: 'Creazione del modulo compilabile in corso…',
};

export default formBuilder;
