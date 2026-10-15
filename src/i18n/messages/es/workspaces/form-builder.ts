import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/form-builder.ts). Missing or '' keys fall back to English. */
const formBuilder: DeepPartial<WorkspaceMessages['form-builder']> = {
  // Choose a PDF
  chooseFile: 'Elegir un PDF',
  kinds: {
    // text field
    text: 'campo de texto',
    // checkbox field
    checkbox: 'campo de casilla de verificación',
    // dropdown field
    dropdown: 'campo de lista desplegable',
    // radio field
    radio: 'campo de botón de opción',
  },
  properties: {
    // Field properties
    titleSelected: 'Propiedades del campo',
    // New field defaults
    titleDefaults: 'Valores predeterminados de los campos nuevos',
    // Field name
    name: 'Nombre del campo',
    // Automatic unique name
    namePlaceholder: 'Nombre único automático',
    // Required field
    required: 'Campo obligatorio',
    // Checked by default
    checkedByDefault: 'Marcada de forma predeterminada',
    // Default value
    defaultValue: 'Valor predeterminado',
    // Multiline text
    multiline: 'Texto de varias líneas',
    // Options (one per line)
    options: 'Opciones (una por línea)',
    // Field options
    optionsLabel: 'Opciones del campo',
    // Option {n}
    defaultOption: 'Opción {n}',
    // Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.
    help: 'Arrastre sobre el PDF para colocar un campo. Arrastre un campo existente para moverlo. Los valores del formulario usan texto compatible con el alfabeto latino. Las opciones de botón de opción aparecen de arriba abajo; colóquelas junto a las etiquetas existentes.',
    // Delete field
    delete: 'Eliminar el campo',
  },
  list: {
    // Form fields
    label: 'Campos del formulario',
    // {name} — page {page}
    item: '{name} — página {page}',
  },
  // Save fillable PDF
  save: 'Guardar PDF rellenable',
  // fillable-form
  defaultName: 'formulario-rellenable',
  // Building fillable form…
  building: 'Creando el formulario rellenable…',
};

export default formBuilder;
