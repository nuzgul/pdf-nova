import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/settings.ts). Missing or '' keys fall back to English. */
const settings: DeepPartial<WorkspaceMessages['settings']> = {
  meta: {
    // Settings
    title: 'Paramètres',
    // Privacy, processing and cloud service settings for PDF NOVA in this browser.
    description: 'Confidentialité, traitement et services cloud de PDF NOVA dans ce navigateur.',
  },
  // Workspace settings
  eyebrow: 'Paramètres de l’espace de travail',
  // Settings
  heading: 'Paramètres',
  // Control what PDF NOVA remembers in this browser, and see how files are processed.
  intro:
    'Choisissez ce que PDF NOVA mémorise dans ce navigateur, et voyez comment les fichiers sont traités.',
  // Engine: in-browser
  engineStatus: 'Moteur : dans le navigateur',
  // Cloud: {count} of {total} services
  cloudStatus: 'Cloud : {count} sur {total} services',
  // Settings sections
  sectionsLabel: 'Sections des paramètres',
  sections: {
    // Privacy & data
    privacy: 'Confidentialité et données',
    // Processing engine
    engine: 'Moteur de traitement',
    // Cloud services
    cloud: 'Services cloud',
    // Account
    account: 'Compte',
  },
  privacy: {
    // Privacy & data
    title: 'Confidentialité et données',
    // Stored in this browser only. Nothing here is sent to a server.
    intro: 'Enregistré dans ce navigateur uniquement. Rien n’est envoyé à un serveur.',
  },
  engine: {
    // Processing engine
    title: 'Moteur de traitement',
    // How in-browser tools work. There is nothing to configure — they run on your device automatically.
    intro:
      'Comment fonctionnent les outils du navigateur. Il n’y a rien à configurer : ils s’exécutent automatiquement sur votre appareil.',
    items: {
      pdf: {
        // PDF engine
        title: 'Moteur PDF',
        // pdf-lib in a Web Worker — merge, split, edit and compress without freezing the page.
        body: 'pdf-lib dans un Web Worker : fusionner, diviser, modifier et compresser sans figer la page.',
      },
      rendering: {
        // Rendering & text
        title: 'Rendu et texte',
        // pdf.js renders previews and extracts text, loaded only when a tool needs it.
        body: 'pdf.js affiche les aperçus et extrait le texte, chargé seulement quand un outil en a besoin.',
      },
      images: {
        // Images
        title: 'Images',
        // Your browser’s canvas encodes JPG, PNG and WebP — no image service involved.
        body: 'Le canevas de votre navigateur encode les JPG, PNG et WebP, sans aucun service d’images.',
      },
      checksums: {
        // Checksums
        title: 'Empreintes',
        // Web Crypto computes a SHA-256 checksum for every result, on your device.
        body: 'Web Crypto calcule une empreinte SHA-256 pour chaque résultat, sur votre appareil.',
      },
    },
  },
  account: {
    // Account & billing
    title: 'Compte et facturation',
    // Sign in, manage your devices or delete your account on the Account page. Every free tool works without signing in.
    intro:
      'Connectez-vous, gérez vos appareils ou supprimez votre compte sur la page Compte. Tous les outils gratuits fonctionnent sans connexion.',
    // Current plan: {plan}
    currentPlan: 'Offre actuelle : {plan}',
    // Free
    free: 'Gratuite',
    // Account
    account: 'Compte',
    // Compare plans
    comparePlans: 'Comparer les offres',
  },
  cloud: {
    // Cloud services
    title: 'Services cloud',
    // Set by the site operator, not per user.
    intro: 'Définis par l’exploitant du site, pas par utilisateur.',
    services: {
      conversion: {
        // Office conversion
        name: 'Conversion Office',
        // Word, Excel, PowerPoint ↔ PDF
        detail: 'Word, Excel, PowerPoint ↔ PDF',
      },
      ocr: {
        // OCR
        name: 'OCR',
        // Text recognition for scans
        detail: 'Reconnaissance de texte pour les scans',
      },
      ai: {
        // AI assistant
        name: 'Assistant IA',
        // Ask, summarize and translate with citations
        detail: 'Interroger, résumer et traduire avec citations',
      },
      'pdf-security': {
        // Encryption
        name: 'Chiffrement',
        // Protect and unlock PDFs
        detail: 'Protéger et déverrouiller des PDF',
      },
      repair: {
        // Repair
        name: 'Réparation',
        // Rebuild damaged PDFs
        detail: 'Reconstruire des PDF endommagés',
      },
      signing: {
        // Digital signatures
        name: 'Signatures numériques',
        // Certificate-based signing
        detail: 'Signature par certificat',
      },
    },
    tools: {
      // one: {count} tool
      one: '{count} outil',
      // other: {count} tools
      other: '{count} outils',
    },
    // Active
    active: 'Actif',
    // Not set up
    notSetUp: 'Non configuré',
  },
  localData: {
    // Local data
    title: 'Données locales',
    // Clear what this browser holds for PDF NOVA.
    intro: 'Effacez ce que ce navigateur conserve pour PDF NOVA.',
  },
  switches: {
    files: {
      // Reuse files across tools
      label: 'Réutiliser les fichiers d’un outil à l’autre',
      // Keep files you open or create in this tab so you can send them to another tool. Memory only — never saved or uploaded.
      description:
        'Gardez les fichiers ouverts ou créés dans cet onglet pour les envoyer à un autre outil. En mémoire uniquement : jamais enregistrés ni envoyés.',
      on: {
        // one: On • {count} file in this tab
        one: 'Activé • {count} fichier dans cet onglet',
        // other: On • {count} files in this tab
        other: 'Activé • {count} fichiers dans cet onglet',
      },
      // Off • files are forgotten when you leave a tool
      off: 'Désactivé • les fichiers sont oubliés quand vous quittez un outil',
    },
    recent: {
      // Remember recently used tools
      label: 'Mémoriser les outils récents',
      // Shows your recent tools on the dashboard. Only tool names and times are stored, in this browser.
      description:
        'Affiche vos outils récents sur le tableau de bord. Seuls les noms des outils et les heures sont enregistrés, dans ce navigateur.',
      on: {
        // one: On • {count} tool remembered
        one: 'Activé • {count} outil mémorisé',
        // other: On • {count} tools remembered
        other: 'Activé • {count} outils mémorisés',
      },
      // Off • nothing is recorded
      off: 'Désactivé • rien n’est enregistré',
    },
  },
  kept: {
    // What this site keeps in your browser
    heading: 'Ce que ce site conserve dans votre navigateur',
    // Files in this tab — memory only
    files: 'Fichiers de cet onglet : mémoire uniquement',
    // Released when you close or reload the tab.
    filesHint: 'Libérés quand vous fermez ou rechargez l’onglet.',
    // Preferences and recent tool names — local storage
    prefs: 'Préférences et noms des outils récents : stockage local',
    // Never file names or contents. No cookies or trackers are set by the in-browser tools.
    prefsHint:
      'Jamais les noms ni le contenu des fichiers. Les outils du navigateur ne déposent ni cookies ni traceurs.',
  },
  reset: {
    // Clear files from this tab
    clearFilesTitle: 'Vider les fichiers de cet onglet',
    clearFilesBody: {
      // one: Releases {count} file held in memory. Downloads you saved are not affected.
      one: 'Libère {count} fichier conservé en mémoire. Les téléchargements enregistrés ne sont pas concernés.',
      // other: Releases {count} files held in memory. Downloads you saved are not affected.
      other:
        'Libère {count} fichiers conservés en mémoire. Les téléchargements enregistrés ne sont pas concernés.',
    },
    clearFilesButton: {
      // one: Clear {count} file
      one: 'Vider {count} fichier',
      // other: Clear {count} files
      other: 'Vider {count} fichiers',
    },
    // Files cleared from this tab.
    filesCleared: 'Fichiers retirés de cet onglet.',
    // Reset local data
    resetTitle: 'Réinitialiser les données locales',
    resetBody: {
      // one: Forgets {count} recent tool and restores default preferences in this browser.
      one: 'Oublie {count} outil récent et rétablit les préférences par défaut dans ce navigateur.',
      // other: Forgets {count} recent tools and restores default preferences in this browser.
      other: 'Oublie {count} outils récents et rétablit les préférences par défaut dans ce navigateur.',
    },
    // Reset everything
    resetButton: 'Tout réinitialiser',
    // Local data reset.
    resetDone: 'Données locales réinitialisées.',
  },
  diagnostics: {
    // Browser diagnostics
    title: 'Diagnostic du navigateur',
    // Checking…
    checking: 'Vérification…',
    // READY
    ready: 'PRÊT',
    // LIMITED
    limited: 'LIMITÉ',
    // CPU threads
    cpuThreads: 'Fils d’exécution du processeur',
    // Device memory
    deviceMemory: 'Mémoire de l’appareil',
    // Max local file
    maxFile: 'Fichier local max.',
    // Available
    available: 'Disponible',
    // Missing
    missing: 'Absent',
    // Fallback
    fallback: 'Solution de repli',
    // SHA-256 ready
    sha256Ready: 'SHA-256 prêt',
    // Unknown
    unknown: 'Inconnu',
    // Not reported
    notReported: 'Non communiquée',
    // ≥ {size} GB
    memory: '≥ {size} Go',
    // {size} MB
    maxSize: '{size} Mo',
  },
};

export default settings;
