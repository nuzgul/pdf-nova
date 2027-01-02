import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/fill-form.ts). Missing or '' keys fall back to English. */
const fillForm: DeepPartial<WorkspaceMessages['fill-form']> = {
  // Choose a PDF form
  chooseFile: 'Choisir un formulaire PDF',
  // Reading the form…
  reading: 'Lecture du formulaire…',
  noFields: {
    // This is a dynamic (XFA) form
    titleXfa: 'Ce formulaire est dynamique (XFA)',
    // This PDF has no fillable fields
    title: 'Ce PDF ne contient aucun champ à remplir',
    // XFA forms need Adobe Acrobat or Reader to fill. They cannot be filled in the browser.
    bodyXfa:
      'Les formulaires XFA doivent être remplis dans Adobe Acrobat ou Reader. Ils ne peuvent pas l’être dans le navigateur.',
    // You can still type on it: add text boxes, check marks and a signature with Edit PDF.
    body: 'Vous pouvez tout de même écrire dessus : ajoutez des zones de texte, des coches et une signature avec l’outil Modifier le texte d’un PDF.',
    // Open in Edit PDF
    openEditor: 'Ouvrir dans Modifier le texte d’un PDF',
  },
  fields: {
    // Fields
    title: 'Champs',
    count: {
      // one: {count} field
      one: '{count} champ',
      // other: {count} fields
      other: '{count} champs',
    },
    // Form fields
    label: 'Champs du formulaire',
    // Page {page}
    page: 'Page {page}',
    // Not placed on a page
    unplaced: 'Non placés sur une page',
    // (read-only)
    readOnly: '(lecture seule)',
    // Clear
    clear: 'Effacer',
    // {label}: signature field (use Sign PDF) — not filled here.
    signature: '{label} : champ de signature (utilisez Signer un PDF) — non rempli ici.',
    // {label}: button — not filled here.
    button: '{label} : bouton — non rempli ici.',
  },
  preview: {
    // Previous page
    previous: 'Page précédente',
    // Next page
    next: 'Page suivante',
    // Page {page} of {count}
    pageOf: 'Page {page} sur {count}',
    // Click a field on the page to edit it
    hint: 'Cliquez sur un champ de la page pour le modifier',
    // Page {page} with the current values
    pageLabel: 'Page {page} avec les valeurs actuelles',
    // Rendering the form…
    rendering: 'Affichage du formulaire…',
    // Preview unavailable.
    unavailable: 'Aperçu indisponible.',
  },
  save: {
    // Save
    title: 'Enregistrer',
    // Save filled PDF
    button: 'Enregistrer le PDF rempli',
    // Flatten the form
    flatten: 'Aplatir le formulaire',
    // Makes the answers part of the page so they can’t be changed. Fields are removed.
    flattenHint:
      'Intègre les réponses à la page pour qu’elles ne puissent plus être modifiées. Les champs sont supprimés.',
    // This form also contains an XFA version. It is removed so every PDF app shows the values you enter.
    xfaRemoved:
      'Ce formulaire contient aussi une version XFA. Elle est supprimée pour que toutes les applications PDF affichent les valeurs que vous saisissez.',
    missing: {
      // one: {count} required field still empty: {names}
      one: '{count} champ obligatoire encore vide : {names}',
      // other: {count} required fields still empty: {names}
      other: '{count} champs obligatoires encore vides : {names}',
    },
    // Text is written in Helvetica (Latin characters). Signature fields: use Sign PDF.
    note: 'Le texte est écrit en Helvetica (caractères latins). Champs de signature : utilisez Signer un PDF.',
    // filled
    suffix: 'rempli',
  },
  steps: {
    // Filling the form…
    filling: 'Remplissage du formulaire…',
    // Filling and flattening…
    fillingFlatten: 'Remplissage et aplatissement…',
    // Checking the filled form…
    checking: 'Vérification du formulaire rempli…',
    // The filled form could not be verified, so it was not saved.
    unverified: 'Le formulaire rempli n’a pas pu être vérifié ; il n’a donc pas été enregistré.',
  },
  result: {
    filled: {
      // one: {count} field filled
      one: '{count} champ rempli',
      // other: {count} fields filled
      other: '{count} champs remplis',
    },
    // flattened
    flattened: 'aplati',
  },
};

export default fillForm;
