import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/metadata.ts). Missing or '' keys fall back to English. */
const metadata: DeepPartial<WorkspaceMessages['metadata']> = {
  // Choose a PDF
  choose: 'Choisir un PDF',
  properties: {
    // Hidden document properties
    title: 'Propriétés cachées du document',
    // Reading metadata…
    reading: 'Lecture des métadonnées…',
    // Present
    present: 'Présent',
    // Not set
    notSet: 'Non défini',
    // Page content is not changed. Text inside the pages (such as names in a letter) is not metadata — use Redact PDF for that.
    note: 'Le contenu des pages n’est pas modifié. Le texte des pages (par exemple des noms dans un courrier) n’est pas une métadonnée — utilisez Caviarder un PDF pour cela.',
  },
  fields: {
    // Title
    title: 'Titre',
    // Author
    author: 'Auteur',
    // Subject
    subject: 'Sujet',
    // Keywords
    keywords: 'Mots-clés',
    // Creator (app)
    creator: 'Créateur (application)',
    // Producer
    producer: 'Producteur',
    // Created
    created: 'Création',
    // Modified
    modified: 'Modification',
    // XMP metadata packet
    xmp: 'Paquet de métadonnées XMP',
  },
  clean: {
    // Clean or edit
    title: 'Nettoyer ou modifier',
    // Remove all metadata
    removeAll: 'Supprimer toutes les métadonnées',
    // Clears every property above, including the XMP packet.
    removeAllHint: 'Efface toutes les propriétés ci-dessus, y compris le paquet XMP.',
    // Leave empty to remove
    placeholder: 'Laisser vide pour supprimer',
    // Remove Metadata & Download
    removeButton: 'Supprimer les métadonnées et télécharger',
    // Save Properties & Download
    saveButton: 'Enregistrer les propriétés et télécharger',
    // Metadata removed
    removedTitle: 'Métadonnées supprimées',
    // Properties updated
    updatedTitle: 'Propriétés mises à jour',
  },
  steps: {
    // Reading file…
    reading: 'Lecture du fichier…',
    // Removing metadata…
    removing: 'Suppression des métadonnées…',
    // Updating properties…
    updating: 'Mise à jour des propriétés…',
  },
};

export default metadata;
