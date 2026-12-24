import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/form-builder.ts). Missing or '' keys fall back to English. */
const formBuilder: DeepPartial<WorkspaceMessages['form-builder']> = {
  // Choose a PDF
  chooseFile: 'Choisir un PDF',
  kinds: {
    // text field
    text: 'champ de texte',
    // checkbox field
    checkbox: 'case à cocher',
    // dropdown field
    dropdown: 'liste déroulante',
    // radio field
    radio: 'boutons radio',
  },
  properties: {
    // Field properties
    titleSelected: 'Propriétés du champ',
    // New field defaults
    titleDefaults: 'Valeurs par défaut du nouveau champ',
    // Field name
    name: 'Nom du champ',
    // Automatic unique name
    namePlaceholder: 'Nom unique automatique',
    // Required field
    required: 'Champ obligatoire',
    // Checked by default
    checkedByDefault: 'Coché par défaut',
    // Default value
    defaultValue: 'Valeur par défaut',
    // Multiline text
    multiline: 'Texte sur plusieurs lignes',
    // Options (one per line)
    options: 'Options (une par ligne)',
    // Field options
    optionsLabel: 'Options du champ',
    // Option {n}
    defaultOption: 'Option {n}',
    // Drag on the PDF to place a field. Drag an existing field to move it. Form values use Latin-compatible text. Radio options appear from top to bottom; place them beside existing labels.
    help: 'Faites glisser sur le PDF pour placer un champ. Faites glisser un champ existant pour le déplacer. Les valeurs du formulaire n’acceptent que du texte compatible avec l’alphabet latin. Les options des boutons radio s’affichent de haut en bas ; placez-les à côté des libellés existants.',
    // Delete field
    delete: 'Supprimer le champ',
  },
  list: {
    // Form fields
    label: 'Champs du formulaire',
    // {name} — page {page}
    item: '{name} — page {page}',
  },
  // Save fillable PDF
  save: 'Enregistrer le PDF à remplir',
  // fillable-form
  defaultName: 'formulaire-a-remplir',
  // Building fillable form…
  building: 'Création du formulaire à remplir…',
};

export default formBuilder;
