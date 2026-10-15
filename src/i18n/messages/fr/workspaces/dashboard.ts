import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/dashboard.ts). Missing or '' keys fall back to English. */
const dashboard: DeepPartial<WorkspaceMessages['dashboard']> = {
  meta: {
    // Dashboard
    title: 'Tableau de bord',
    // Your PDF NOVA workspace: recent tools, files open in this tab and quick actions.
    description:
      'Votre espace de travail PDF NOVA : outils récents, fichiers ouverts dans cet onglet et actions rapides.',
  },
  // Workspace • This device
  eyebrow: 'Espace de travail • Cet appareil',
  // Your PDF workspace
  heading: 'Votre espace PDF',
  toolsReady: {
    // one: {count} in-browser tool ready • {zero} of your files uploaded by it
    one: '{count} outil prêt dans le navigateur • {zero} de vos fichiers envoyé par cet outil',
    // other: {count} in-browser tools ready • {zero} of your files uploaded by them
    other: '{count} outils prêts dans le navigateur • {zero} de vos fichiers envoyé par ces outils',
  },
  // 0 bytes
  zeroBytes: '0 octet',
  // How files are handled
  howFilesAreHandled: 'Traitement des fichiers',
  // Settings
  settings: 'Paramètres',
  // Workspace status
  status: 'État de l’espace de travail',
  // Browser tools
  browserTools: 'Outils du navigateur',
  // ready
  ready: 'prêts',
  // Run on this device
  runOnDevice: 'Sur cet appareil',
  // • no upload
  noUpload: '• aucun envoi',
  // Cloud services
  cloudServices: 'Services cloud',
  // of {total} on
  servicesOn: 'sur {total} actifs',
  // Cloud service status
  serviceStatus: 'État des services cloud',
  capabilities: {
    // Office
    conversion: 'Office',
    // OCR
    ocr: 'OCR',
    // AI
    ai: 'IA',
    // Security
    'pdf-security': 'Sécurité',
    // Repair
    repair: 'Réparation',
    // Signing
    signing: 'Signature',
  },
  // (configured)
  configured: '(configuré)',
  // (not configured)
  notConfigured: '(non configuré)',
  // Plan
  plan: 'Offre',
  // Free
  free: 'Gratuite',
  // No account needed •
  noAccountNeeded: 'Aucun compte requis •',
  // Compare plans
  comparePlans: 'Comparer les offres',
  // Quick actions:
  quickActions: 'Actions rapides :',
  actions: {
    // Images to PDF
    imagesToPdf: 'Images en PDF',
    // Combine files
    combine: 'Combiner des fichiers',
    // Shrink a PDF
    shrink: 'Alléger un PDF',
    // Clean metadata
    cleanMetadata: 'Nettoyer les métadonnées',
  },
  // Popular tools
  popularTools: 'Outils populaires',
  // • All run in your browser
  allInBrowser: '• Tous fonctionnent dans votre navigateur',
  // Explore all {count} tools
  exploreAll: 'Découvrir les {count} outils',
  // Tool categories
  categoriesLabel: 'Catégories d’outils',
  categoryTools: {
    // one: {count} tool • {ready} ready
    one: '{count} outil • prêts : {ready}',
    // other: {count} tools • {ready} ready
    other: '{count} outils • prêts : {ready}',
  },
  dropzone: {
    // In-browser engine
    engine: 'Moteur dans le navigateur',
    // PDF, JPG, PNG, WebP up to {max} MB
    accepted: 'PDF, JPG, PNG, WebP jusqu’à {max} Mo',
    // Drop a document to get started
    title: 'Déposez un document pour commencer',
    // Files stay in your browser — choose what to do with them next.
    intro: 'Les fichiers restent dans votre navigateur : choisissez ensuite ce que vous voulez en faire.',
    selected: {
      // one: {count} file selected
      one: '{count} fichier sélectionné',
      // other: {count} files selected
      other: '{count} fichiers sélectionnés',
    },
    // {size} • What would you like to do?
    whatNext: '{size} • Que voulez-vous faire ?',
    // Mixed PDFs and images can’t go to one tool — pick files of one type.
    mixed:
      'Des PDF et des images ne peuvent pas aller dans le même outil : choisissez des fichiers d’un seul type.',
    // Choose different files
    chooseOther: 'Choisir d’autres fichiers',
    // Browse files
    browse: 'Parcourir les fichiers',
    // Please choose PDF or image files (JPG, PNG, WebP).
    unsupported: 'Veuillez choisir des fichiers PDF ou des images (JPG, PNG, WebP).',
    // Files larger than {max} MB can’t be processed in the browser.
    tooLarge: 'Les fichiers de plus de {max} Mo ne peuvent pas être traités dans le navigateur.',
  },
  memory: {
    // Files in this tab
    title: 'Fichiers dans cet onglet',
    files: {
      // one: file
      one: 'fichier',
      // other: files
      other: 'fichiers',
    },
    // {size} in memory
    inMemory: '{size} en mémoire',
    // Not uploaded
    notUploaded: 'Non envoyés',
  },
  recent: {
    // Recently used tools
    title: 'Outils récents',
    // On this device
    onDevice: 'Sur cet appareil',
    // No tools used yet
    empty: 'Aucun outil utilisé pour l’instant',
    // History is turned off
    off: 'L’historique est désactivé',
    // Tools you open will appear here. Only the tool name is remembered — never your files.
    emptyHint:
      'Les outils que vous ouvrez apparaîtront ici. Seul le nom de l’outil est mémorisé, jamais vos fichiers.',
    // Turn on “Remember recently used tools” in Settings to see them here.
    offHint: 'Activez « Mémoriser les outils récents » dans les paramètres pour les voir ici.',
    remembered: {
      // one: {count} tool remembered in this browser
      one: '{count} outil mémorisé dans ce navigateur',
      // other: {count} tools remembered in this browser
      other: '{count} outils mémorisés dans ce navigateur',
    },
    // Manage
    manage: 'Gérer',
  },
};

export default dashboard;
