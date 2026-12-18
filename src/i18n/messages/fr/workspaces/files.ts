import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/files.ts). Missing or '' keys fall back to English. */
const files: DeepPartial<WorkspaceMessages['files']> = {
  meta: {
    // Files
    title: 'Fichiers',
    // Files opened or created in this browser tab — reuse them in any in-browser PDF NOVA tool.
    description:
      'Fichiers ouverts ou créés dans cet onglet du navigateur : réutilisez-les dans n’importe quel outil PDF NOVA du navigateur.',
  },
  // Files
  heading: 'Fichiers',
  // Local session
  localSession: 'Session locale',
  // Files you open or create in this tab, ready to use in another tool. They stay in your browser’s memory — nothing is uploaded, and the list clears when you close the tab.
  intro:
    'Les fichiers que vous ouvrez ou créez dans cet onglet, prêts à être utilisés dans un autre outil. Ils restent dans la mémoire de votre navigateur : rien n’est envoyé, et la liste se vide quand vous fermez l’onglet.',
  // Storage
  storage: 'Stockage',
  device: {
    // Your device
    title: 'Votre appareil',
    // Downloads folder
    subtitle: 'Dossier Téléchargements',
    // Always
    badge: 'Toujours',
    // Results are saved where your browser puts downloads. Keep anything you need before closing the tab.
    body: 'Les résultats sont enregistrés là où votre navigateur place les téléchargements. Gardez ce dont vous avez besoin avant de fermer l’onglet.',
    // SHA-256 checksum shown for each result
    checksum: 'Empreinte SHA-256 affichée pour chaque résultat',
  },
  cloud: {
    // Cloud storage
    title: 'Stockage cloud',
    // Saved files & sync
    subtitle: 'Fichiers enregistrés et synchronisation',
    // Not set up
    badge: 'Non configuré',
    // Saving files to an account needs a storage service, which isn’t enabled in this deployment.
    body: 'Enregistrer des fichiers dans un compte nécessite un service de stockage, qui n’est pas activé sur ce site.',
    // See plans
    plans: 'Voir les offres',
  },
  drives: {
    // Cloud drives
    title: 'Drives cloud',
    // Google Drive, Dropbox, OneDrive
    subtitle: 'Google Drive, Dropbox, OneDrive',
    // Connected per tab
    badge: 'Connecté par onglet',
    // Open files from your drive into this list, or select files below and save them to your drive. Files go straight between this tab and your drive.
    body: 'Ouvrez des fichiers de votre drive dans cette liste, ou sélectionnez des fichiers ci-dessous et enregistrez-les dans votre drive. Les fichiers passent directement entre cet onglet et votre drive.',
  },
  local: {
    // In-browser processing
    title: 'Traitement dans le navigateur',
    // Local tools only
    subtitle: 'Outils locaux uniquement',
    // On-device
    badge: 'Sur l’appareil',
    // Tools marked “Runs in your browser” process files with your device’s CPU. Cloud tools say so before they upload anything.
    body: 'Les outils marqués « Fonctionne dans votre navigateur » traitent les fichiers avec le processeur de votre appareil. Les outils cloud vous préviennent avant d’envoyer quoi que ce soit.',
    // Privacy details
    privacy: 'Confidentialité',
  },
  // {several} — select them below and choose {openIn}, or start a tool:
  batch: '{several} : sélectionnez-les ci-dessous et choisissez {openIn}, ou lancez un outil :',
  // Work with several files
  batchStrong: 'Travailler sur plusieurs fichiers',
  tab: {
    // This tab
    title: 'Cet onglet',
    // Memory only
    subtitle: 'Mémoire uniquement',
    // Active
    active: 'Actif',
    // {used} of {total}
    usage: '{used} sur {total}',
    // Cleared when the tab closes
    cleared: 'Vidé à la fermeture de l’onglet',
    // Clear
    clear: 'Vider',
  },
  add: {
    // Add files
    button: 'Ajouter des fichiers',
    skipped: {
      // one: Skipped {count} file: only PDFs and images up to {max} MB.
      one: '{count} fichier ignoré : uniquement des PDF et des images jusqu’à {max} Mo.',
      // other: Skipped {count} files: only PDFs and images up to {max} MB.
      other: '{count} fichiers ignorés : uniquement des PDF et des images jusqu’à {max} Mo.',
    },
  },
  // Open in…
  openIn: 'Ouvrir dans…',
  // No in-browser tool accepts this selection
  noTarget: 'Aucun outil du navigateur n’accepte cette sélection',
  table: {
    // Files in this tab
    heading: 'Fichiers dans cet onglet',
    // Filter files
    filterLabel: 'Filtrer les fichiers',
    // All files ({count})
    all: 'Tous les fichiers ({count})',
    // Opened ({count})
    opened: 'Ouverts ({count})',
    // Created ({count})
    created: 'Créés ({count})',
    // Filter by name
    nameFilter: 'Filtrer par nom',
    // Filter by name…
    namePlaceholder: 'Filtrer par nom…',
    // Oldest
    oldest: 'Plus anciens',
    // Newest
    newest: 'Plus récents',
    selected: {
      // one: {count} file selected
      one: '{count} fichier sélectionné',
      // other: {count} files selected
      other: '{count} fichiers sélectionnés',
    },
    // Download
    download: 'Télécharger',
    // Remove from list
    removeFromList: 'Retirer de la liste',
    // Session file list is turned off
    off: 'La liste des fichiers de session est désactivée',
    // No files match this filter
    noMatch: 'Aucun fichier ne correspond à ce filtre',
    // No files in this tab yet
    empty: 'Aucun fichier dans cet onglet pour l’instant',
    // Turn it back on in {settings} to reuse files across tools.
    offHint: 'Réactivez-la dans les {settings} pour réutiliser des fichiers d’un outil à l’autre.',
    // Settings
    settingsLink: 'paramètres',
    // Files you open or create with in-browser tools appear here so you can use them in another tool. This recent-files list is kept in tab memory and cleared when you close the tab. Separately, your active PDF is saved locally for refresh recovery; use Close Document to remove it.
    emptyHint:
      'Les fichiers que vous ouvrez ou créez avec les outils du navigateur apparaissent ici pour être utilisés dans un autre outil. Cette liste est conservée dans la mémoire de l’onglet et vidée quand vous le fermez. Par ailleurs, votre PDF actif est enregistré localement pour être récupéré après un rechargement ; utilisez « Fermer le document » pour le supprimer.',
    // Select all visible files
    selectAll: 'Sélectionner tous les fichiers affichés',
    // Document
    document: 'Document',
    // Details
    details: 'Détails',
    // Added
    added: 'Ajouté',
    // Source
    source: 'Source',
    // Stored
    stored: 'Stockage',
    // Actions
    actions: 'Actions',
    // Select {name}
    select: 'Sélectionner {name}',
    // Created by {tool}
    createdBy: 'Créé par {tool}',
    // Opened in {tool}
    openedIn: 'Ouvert dans {tool}',
    places: {
      // Dashboard
      dashboard: 'Tableau de bord',
      // Files
      files: 'Fichiers',
    },
    pages: {
      // one: {count} page
      one: '{count} page',
      // other: {count} pages
      other: '{count} pages',
    },
    // File
    file: 'Fichier',
    // Created
    createdBadge: 'Créé',
    // Opened
    openedBadge: 'Ouvert',
    // This tab only
    tabOnly: 'Cet onglet uniquement',
    // Download {name}
    downloadFile: 'Télécharger {name}',
    // Remove {name} from this list
    removeFile: 'Retirer {name} de cette liste',
    // {list} • {size} in this tab’s memory • nothing uploaded
    footer: '{list} • {size} dans la mémoire de l’onglet • rien n’est envoyé',
    // Showing {shown} of {total} files
    showing: '{shown} fichiers affichés sur {total}',
    count: {
      // one: {count} file
      one: '{count} fichier',
      // other: {count} files
      other: '{count} fichiers',
    },
    // Manage files
    manage: 'Gérer les fichiers',
  },
};

export default files;
