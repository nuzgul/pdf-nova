import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-ops.ts). Missing or '' keys fall back to English. */
const adminOps: DeepPartial<WorkspaceMessages['admin-ops']> = {
  plans: {
    // Free Forever
    free: 'Gratuit pour toujours',
    // PDF NOVA Pro
    pro: 'PDF NOVA Pro',
    // Enterprise
    enterprise: 'Entreprise',
  },
  ai: {
    // AI & APIs
    title: 'IA et API',
    // Requests and tokens are measured on every AI call (provider-reported token counts). Costs are estimates from the prices you set below; the provider's invoice is the authority.
    intro:
      'Les requêtes et les jetons sont mesurés à chaque appel IA (nombres de jetons indiqués par le fournisseur). Les coûts sont des estimations basées sur les prix saisis ci-dessous ; la facture du fournisseur fait foi.',
    stats: {
      // Requests
      requests: 'Requêtes',
      // {count} failed
      failed: '{count} en échec',
      // Tokens in / out
      tokens: 'Jetons entrants / sortants',
      // Avg duration
      avgDuration: 'Durée moyenne',
      // Estimated cost
      estimatedCost: 'Coût estimé',
      // Some models have no price set
      someUnpriced: 'Certains modèles n’ont pas de prix défini',
      // From your price table
      fromPriceTable: 'D’après votre grille de prix',
    },
    daily: {
      // Requests per day (errors in red)
      title: 'Requêtes par jour (erreurs en rouge)',
      // AI requests
      chartLabel: 'Requêtes IA',
    },
    engine: {
      // Engine
      title: 'Moteur',
      // Provider
      provider: 'Fournisseur',
      // Document tools
      documentTools: 'Outils de documents',
      // Translate
      translate: 'Traduction',
      // Status
      status: 'Statut',
      // Enabled
      enabled: 'Activée',
      // Switched off
      switchedOff: 'Désactivée',
      // No AI key is configured on the server (ANTHROPIC_API_KEY or GROQ_API_KEY).
      noKey: 'Aucune clé IA n’est configurée sur le serveur (ANTHROPIC_API_KEY ou GROQ_API_KEY).',
      // Provider and model come from the server .env (Claude when ANTHROPIC_API_KEY is set, otherwise Groq). Keys are never shown or sent to the browser; changing them is a server change.
      note: 'Le fournisseur et le modèle viennent du .env du serveur (Claude si ANTHROPIC_API_KEY est définie, sinon Groq). Les clés ne sont jamais affichées ni envoyées au navigateur ; les modifier se fait côté serveur.',
      // Emergency: switch AI off
      switchOff: 'Urgence : désactiver l’IA',
      // Switch AI back on
      switchOn: 'Réactiver l’IA',
      // Switch every AI tool off now? Visitors see "temporarily unavailable" until you switch it back on.
      confirmOff:
        'Désactiver tous les outils IA maintenant ? Les visiteurs verront « temporairement indisponible » jusqu’à leur réactivation.',
      // Switch the AI tools back on?
      confirmOn: 'Réactiver les outils IA ?',
    },
    byModel: {
      // By model
      title: 'Par modèle',
      head: {
        // Model
        model: 'Modèle',
        // Requests
        requests: 'Requêtes',
        // Errors
        errors: 'Erreurs',
        // Tokens in
        tokensIn: 'Jetons entrants',
        // Tokens out
        tokensOut: 'Jetons sortants',
        // Est. cost
        cost: 'Coût est.',
      },
      // No AI requests in this range.
      empty: 'Aucune requête IA sur cette période.',
    },
    byTool: {
      // By tool
      title: 'Par outil',
      head: {
        // Tool
        tool: 'Outil',
        // Requests
        requests: 'Requêtes',
        // Errors
        errors: 'Erreurs',
        // Avg
        avg: 'Moy.',
      },
      // No AI requests in this range.
      empty: 'Aucune requête IA sur cette période.',
      // Errors: {codes}
      errors: 'Erreurs : {codes}',
    },
    topAccounts: {
      // Top accounts by AI requests
      title: 'Principaux comptes par requêtes IA',
      head: {
        // Account
        account: 'Compte',
        // Requests
        requests: 'Requêtes',
        // Tokens
        tokens: 'Jetons',
      },
      // No signed-in AI usage in this range.
      empty: 'Aucun usage IA de comptes connectés sur cette période.',
      // deleted account
      deleted: 'compte supprimé',
    },
    quotas: {
      // Quotas
      title: 'Quotas',
      head: {
        // Plan
        plan: 'Formule',
        // AI requests per day
        requests: 'Requêtes IA par jour',
      },
      // Fair use
      fairUse: 'Usage raisonnable',
      // No AI (Pro feature)
      noAi: 'Pas d’IA (fonction Pro)',
      // Plan quotas are part of the plan catalogue (code). The fair-use cap below applies to every signed-in account on top of it, enforced by /api/ai on the server.
      note: 'Les quotas des formules font partie du catalogue des formules (code). Le plafond d’usage raisonnable ci-dessous s’y ajoute pour chaque compte connecté, appliqué par /api/ai côté serveur.',
      // Save cap
      saveCap: 'Enregistrer le plafond',
      // Fair-use cap: AI requests per account per day (empty = none)
      capLabel: 'Plafond d’usage raisonnable : requêtes IA par compte et par jour (vide = aucun)',
    },
    prices: {
      // Price table for cost estimates (USD per 1M tokens)
      title: 'Grille de prix pour l’estimation des coûts (USD par million de jetons)',
      head: {
        // Model
        model: 'Modèle',
        // Input
        input: 'Entrée',
        // Output
        output: 'Sortie',
      },
      // No prices set: costs are not estimated.
      empty: 'Aucun prix défini : les coûts ne sont pas estimés.',
      // Remove
      remove: 'Supprimer',
      // Save price
      save: 'Enregistrer le prix',
      // Model
      model: 'Modèle',
      // Input $/1M
      inputLabel: 'Entrée $/1 M',
      // Output $/1M
      outputLabel: 'Sortie $/1 M',
      // Copy prices from the provider's pricing page. A free plan (Groq free tier) costs $0 — enter 0 to say so.
      note: 'Copiez les prix depuis la page tarifaire du fournisseur. Une offre gratuite (offre gratuite de Groq) coûte 0 $ : saisissez 0 pour l’indiquer.',
    },
  },
  tools: {
    // PDF Tools
    title: 'Outils PDF',
    // Every tool in the registry. Executions are counted for server tools (AI, conversion, processing); browser tools run on the visitor's device and are not tracked.
    intro:
      'Tous les outils du registre. Les exécutions sont comptées pour les outils serveur (IA, conversion, traitement) ; les outils du navigateur s’exécutent sur l’appareil du visiteur et ne sont pas suivis.',
    maintenance: {
      // Maintenance
      title: 'Maintenance',
      // A tool in maintenance shows “Under maintenance — we’ll be back soon with cooler features” (in the visitor’s language) and your note, if any, instead of its workspace; its server API (if any) refuses requests. Browser tools already loaded in an open tab keep working until the page is reloaded.
      body: 'Un outil en maintenance affiche « En maintenance — nous revenons bientôt avec des fonctionnalités encore plus cool » (dans la langue du visiteur) et votre note éventuelle à la place de son espace de travail ; son API serveur (le cas échéant) refuse les requêtes. Les outils du navigateur déjà chargés dans un onglet ouvert continuent de fonctionner jusqu’au rechargement de la page.',
      // Put in maintenance
      submit: 'Mettre en maintenance',
      // Take this tool offline for visitors now?
      confirm: 'Mettre cet outil hors ligne pour les visiteurs maintenant ?',
      // Tool
      tool: 'Outil',
      // Note for visitors, shown under the message (optional, not translated)
      message: 'Note pour les visiteurs, affichée sous le message (facultative, non traduite)',
      // Back on Monday.
      placeholder: 'De retour lundi.',
      // Maintenance
      badge: 'Maintenance',
      // Bring back online
      backOnline: 'Remettre en ligne',
      // Bring /{slug} back online?
      confirmOnline: 'Remettre /{slug} en ligne ?',
    },
    head: {
      // Tool
      tool: 'Outil',
      // Category
      category: 'Catégorie',
      // Status
      status: 'Statut',
      // Plan
      plan: 'Formule',
      // Processing
      processing: 'Traitement',
      // Runs
      runs: 'Exécutions',
      // Failures
      failures: 'Échecs',
      // Avg time
      avgTime: 'Durée moy.',
    },
    rowActions: {
      // Deactivate
      deactivate: 'Désactiver',
      // Activate
      activate: 'Activer',
      // Turn off /{slug} for visitors? Its page will show “Under maintenance — we’ll be back soon with cooler features” and its server API will refuse requests.
      deactivateConfirm:
        'Désactiver /{slug} pour les visiteurs ? Sa page affichera « En maintenance — nous revenons bientôt avec des fonctionnalités encore plus cool » et son API serveur refusera les requêtes.',
      // Turn /{slug} back on for visitors?
      activateConfirm: 'Réactiver /{slug} pour les visiteurs ?',
    },
    // Live
    live: 'En ligne',
    // Not available ({status})
    notAvailable: 'Indisponible ({status})',
    toolStatus: {
      // live
      live: 'en ligne',
      // needs backend
      'needs-backend': 'nécessite un serveur',
      // planned
      planned: 'prévu',
    },
    // Pro
    pro: 'Pro',
    // Free
    free: 'Gratuit',
    processingMode: {
      // local
      local: 'local',
      // cloud
      cloud: 'cloud',
      // hybrid
      hybrid: 'hybride',
    },
    // needs {backend}
    needs: 'nécessite : {backend}',
    backend: {
      // conversion
      conversion: 'conversion',
      // AI
      ai: 'IA',
      // OCR
      ocr: 'OCR',
      // PDF security
      'pdf-security': 'sécurité PDF',
      // repair
      repair: 'réparation',
      // signing
      signing: 'signature',
    },
    // {count} ({pct})
    failures: '{count} ({pct})',
  },
  jobs: {
    // Processing jobs
    title: 'Tâches de traitement',
    // One row per server request (AI, conversion, processing). Server jobs are synchronous: each finishes or fails inside its request, the file is deleted right after, and the visitor simply tries again — so there is no queue to retry or cancel. No file names or contents are recorded.
    intro:
      'Une ligne par requête serveur (IA, conversion, traitement). Les tâches serveur sont synchrones : chacune réussit ou échoue au sein de sa requête, le fichier est supprimé juste après et le visiteur réessaie simplement ; il n’y a donc ni file d’attente à relancer ni tâche à annuler. Aucun nom ni contenu de fichier n’est enregistré.',
    filter: {
      // Type
      type: 'Type',
      // All
      all: 'Tous',
      // Outcome
      outcome: 'Résultat',
      // Apply
      apply: 'Appliquer',
    },
    kind: {
      // AI
      ai: 'IA',
      // Conversion
      convert: 'Conversion',
      // Processing
      process: 'Traitement',
    },
    outcome: {
      // Succeeded
      ok: 'Réussie',
      // Failed
      error: 'Échec',
    },
    head: {
      // Job
      job: 'Tâche',
      // Time
      time: 'Heure',
      // Type
      type: 'Type',
      // Tool
      tool: 'Outil',
      // Provider / model
      provider: 'Fournisseur / modèle',
      // State
      state: 'État',
      // Duration
      duration: 'Durée',
    },
    // No server jobs recorded yet.
    empty: 'Aucune tâche serveur enregistrée pour l’instant.',
  },
  storage: {
    // Cloud storage
    title: 'Stockage cloud',
    // PDF NOVA-managed storage only. Users' own Google Drive, Dropbox and OneDrive are never accessible here.
    intro:
      'Uniquement le stockage géré par PDF NOVA. Les Google Drive, Dropbox et OneDrive personnels des utilisateurs ne sont jamais accessibles ici.',
    none: {
      // PDF NOVA cloud storage does not exist yet
      title: 'Le stockage cloud PDF NOVA n’existe pas encore',
      // No document is stored by PDF NOVA: browser tools never upload files, and server tools keep an upload only in a private temporary folder during the request (deleted right after, and swept after {minutes} minutes at the latest). There is therefore no used capacity, no orphaned files and no sync jobs to show.
      body1:
        'PDF NOVA ne conserve aucun document : les outils du navigateur n’envoient jamais de fichiers, et les outils serveur ne gardent un envoi que dans un dossier temporaire privé pendant la requête (supprimé juste après, et nettoyé au plus tard après {minutes} minutes). Il n’y a donc ni capacité utilisée, ni fichiers orphelins, ni tâches de synchronisation à afficher.',
      // The plan catalogue already reserves storage quotas (below). Building PDF NOVA storage needs a storage provider (e.g. S3-compatible object storage), per-account accounting and a retention policy first.
      body2:
        'Le catalogue des formules prévoit déjà des quotas de stockage (ci-dessous). Créer le stockage PDF NOVA suppose d’abord un fournisseur de stockage (p. ex. un stockage objet compatible S3), une comptabilité par compte et une politique de conservation.',
    },
    quota: {
      // Storage quota by plan (entitlement configuration)
      title: 'Quota de stockage par formule (configuration des droits)',
      head: {
        // Plan
        plan: 'Formule',
        // Quota
        quota: 'Quota',
        // Accounts
        accounts: 'Comptes',
        // Allocated if built
        allocated: 'Alloué si construit',
      },
      // {n} GB
      gb: '{n} Go',
    },
  },
  health: {
    // System health
    title: 'État du système',
    // Checks run now, from the server, each time this page loads. Not-configured services are shown as such, never as operational.
    intro:
      'Les vérifications sont exécutées à chaque chargement de cette page, depuis le serveur. Les services non configurés sont signalés comme tels, jamais comme opérationnels.',
    failing: {
      // one: {count} check failing
      one: '{count} vérification en échec',
      // other: {count} checks failing
      other: '{count} vérifications en échec',
    },
    degraded: {
      // one: {count} check degraded
      one: '{count} vérification dégradée',
      // other: {count} checks degraded
      other: '{count} vérifications dégradées',
    },
    // All configured checks passed
    allOk: 'Toutes les vérifications configurées ont réussi',
    // Checks
    checksTitle: 'Vérifications',
    head: {
      // Service
      service: 'Service',
      // State
      state: 'État',
      // Detail
      detail: 'Détail',
      // Time
      time: 'Durée',
    },
    // Deployment
    deployment: 'Déploiement',
    checks: {
      // Accounts database (SQLite)
      db: 'Base de données des comptes (SQLite)',
      // Sign-in & email
      auth: 'Connexion et e-mail',
      // AI provider (Groq)
      aiGroq: 'Fournisseur IA (Groq)',
      // AI provider (Anthropic)
      aiAnthropic: 'Fournisseur IA (Anthropic)',
      // AI provider
      ai: 'Fournisseur IA',
      // Document conversion (Gotenberg)
      gotenberg: 'Conversion de documents (Gotenberg)',
      // Processing service
      processing: 'Service de traitement',
      // Billing (Stripe)
      billing: 'Facturation (Stripe)',
      // Server jobs, last 24 h
      jobs: 'Tâches serveur, dernières 24 h',
    },
    state: {
      // ok
      ok: 'OK',
      // degraded
      degraded: 'dégradé',
      // down
      down: 'en panne',
      // not configured
      'not-configured': 'non configuré',
    },
    detail: {
      // HTTP {status}
      httpStatus: 'HTTP {status}',
      // No answer within 5 s
      noAnswer: 'Aucune réponse en 5 s',
      // Unreachable
      unreachable: 'Injoignable',
      // {mb} MB
      dbSize: '{mb} Mo',
      // Query failed
      queryFailed: 'Échec de la requête',
      // Providers: {providers} · email configured
      authEmailOn: 'Fournisseurs : {providers} · e-mail configuré',
      // Providers: {providers} · email NOT configured
      authEmailOff: 'Fournisseurs : {providers} · e-mail NON configuré',
      // AUTH_SECRET not set
      authNotSet: 'AUTH_SECRET non défini',
      // No ANTHROPIC_API_KEY or GROQ_API_KEY
      noAiKey: 'Ni ANTHROPIC_API_KEY ni GROQ_API_KEY',
      // GOTENBERG_URL not set
      gotenbergNotSet: 'GOTENBERG_URL non défini',
      // Configured (no health endpoint to call)
      processingConfigured: 'Configuré (aucun point de contrôle à interroger)',
      // PROCESSING_SERVICE_URL not set
      processingNotSet: 'PROCESSING_SERVICE_URL non défini',
      // Checkout, subscriptions and webhooks are not built yet
      billingTest: 'Stripe connecté en mode test (aucun vrai paiement)',
      billingLive: 'Stripe connecté en mode réel (vrais paiements)',
      billingNotSet: 'STRIPE_SECRET_KEY, secret du webhook ou prix non définis',
      // {requests} requests, {errors} errors ({rate}%)
      jobsSummary: '{requests} requêtes, {errors} erreurs ({rate} %)',
      // No server jobs recorded
      jobsNone: 'Aucune tâche serveur enregistrée',
    },
    build: {
      // Build ID
      buildId: 'ID de build',
      // Node
      node: 'Node',
      // Started at
      startedAt: 'Démarré le',
      // Environment
      environment: 'Environnement',
    },
  },
};

export default adminOps;
