import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-analytics.ts). Missing or '' keys fall back to English. */
const adminAnalytics: DeepPartial<WorkspaceMessages['admin-analytics']> = {
  page: {
    // Analytics
    title: 'Statistiques',
    // Visitors, accounts and PDF tool runs from PDF NOVA’s own cookieless analytics. Days are calendar days in {tz}.
    intro:
      'Visiteurs, comptes et utilisations des outils PDF issus des statistiques sans cookie de PDF NOVA. Les jours sont des jours calendaires en {tz}.',
    // Collected since {since}; there is no earlier history.
    since: 'Données collectées depuis le {since} ; il n’y a pas d’historique antérieur.',
    // Nothing collected yet: numbers start with the first visit after this release.
    noData: 'Rien n’a encore été collecté : les chiffres démarrent à la première visite après cette version.',
    // Server processing times and errors are under PDF Tools and Processing Jobs.
    processing:
      'Les temps de traitement et les erreurs côté serveur se trouvent dans Outils PDF et Traitements.',
    // Showing {range}; changes compare with the day before.
    showingDay: 'Période affichée : {range} ; les variations sont comparées à la veille.',
    // Showing {range}; changes compare with the same number of days before.
    showingRange:
      'Période affichée : {range} ; les variations sont comparées au même nombre de jours précédent.',
  },
  range: {
    // Date range
    label: 'Période',
    // Today
    today: 'Aujourd’hui',
    // Last 7 days
    last7: '7 derniers jours',
    // Last 30 days
    last30: '30 derniers jours',
    // Custom date range
    customLabel: 'Période personnalisée',
    // From
    from: 'Du',
    // To
    to: 'Au',
    // Apply
    apply: 'Appliquer',
  },
  segment: {
    // Guests (no account)
    guest: 'Invités (sans compte)',
    // Free
    free: 'Gratuit',
    // Pro
    pro: 'Pro',
    // Enterprise
    enterprise: 'Entreprise',
    // Registered (signed in)
    registered: 'Inscrits (connectés)',
  },
  runsBy: {
    // Guest runs
    guest: 'Exécutions invités',
    // Free runs
    free: 'Exécutions Gratuit',
    // Pro runs
    pro: 'Exécutions Pro',
    // Enterprise runs
    enterprise: 'Exécutions Entreprise',
  },
  limit: {
    // Pro-only tool
    upgrade: 'Outil réservé à Pro',
    // File over plan size
    fileSize: 'Fichier trop volumineux pour l’offre',
    // AI limit (daily cap or monthly allowance)
    aiDaily: 'Limite d’IA (plafond quotidien ou allocation mensuelle)',
  },
  device: {
    // Desktop
    desktop: 'Ordinateur',
    // Mobile
    mobile: 'Mobile',
    // Tablet
    tablet: 'Tablette',
  },
  // Home (/)
  pageHome: 'Accueil (/)',
  // {tool} ({path})
  pageTool: '{tool} ({path})',
  // Direct / unknown
  directSource: 'Direct / inconnu',
  // new
  changeNew: 'nouveau',
  visitors: {
    // Visitors and accounts
    title: 'Visiteurs et comptes',
    // Page views
    pageViews: 'Pages vues',
    // Sessions
    sessions: 'Sessions',
    // Unique visitors
    unique: 'Visiteurs uniques',
    // Anonymous visitors
    anonymous: 'Visiteurs anonymes',
    // {share} of visitors
    anonymousHint: '{share} des visiteurs',
    // Active users
    active: 'Utilisateurs actifs',
    // New registrations
    newRegistrations: 'Nouvelles inscriptions',
    // Registered users
    registered: 'Utilisateurs inscrits',
    // all accounts, today
    registeredHint: 'tous les comptes, aujourd’hui',
    // Unique visitors per day
    perDay: 'Visiteurs uniques par jour',
    // Unique visitors per week (last 8 weeks)
    perWeek: 'Visiteurs uniques par semaine (8 dernières semaines)',
    // Unique visitors
    chartDay: 'Visiteurs uniques',
    // Unique visitors per week
    chartWeek: 'Visiteurs uniques par semaine',
    // Guests and registered users
    guestsTitle: 'Invités et utilisateurs inscrits',
    guestsHead: [
      // Segment
      'Segment',
      // Visitors / users
      'Visiteurs / utilisateurs',
      // Successful tool runs
      'Exécutions réussies',
      // Share of runs
      'Part des exécutions',
    ],
    // Free and Pro
    plansTitle: 'Gratuit et Pro',
    plansHead: [
      // Plan
      'Offre',
      // Accounts (today)
      'Comptes (aujourd’hui)',
      // Active in range
      'Actifs sur la période',
      // Successful tool runs
      'Exécutions réussies',
    ],
    // “Active” and runs use the plan at the time of each visit or run.
    plansNote: '« Actif » et les exécutions utilisent l’offre au moment de chaque visite ou exécution.',
  },
  tools: {
    // PDF tools
    title: 'Outils PDF',
    // Most used today
    topToday: 'Le plus utilisé aujourd’hui',
    // Most used, last 7 days
    top7: 'Le plus utilisé, 7 derniers jours',
    // {n} successful runs
    successfulRuns: '{n} exécutions réussies',
    // No runs today yet
    noRunsToday: 'Aucune exécution aujourd’hui pour l’instant',
    // No runs in the last 7 days
    noRuns7: 'Aucune exécution sur les 7 derniers jours',
    // Successful runs
    ok: 'Exécutions réussies',
    // Failed runs
    failed: 'Exécutions échouées',
    // {share} of all runs
    failedHint: '{share} de toutes les exécutions',
    // Retries
    retries: 'Nouvelles tentatives',
    // run again within 10 min of a failure
    retriesHint: 'relancées dans les 10 min suivant un échec',
    // Tool runs per day (failures in red)
    perDay: 'Exécutions par jour (échecs en rouge)',
    // Successful tool runs per week (last 8 weeks)
    perWeek: 'Exécutions réussies par semaine (8 dernières semaines)',
    // Successful tool runs
    chartDay: 'Exécutions réussies',
    // Successful tool runs per week
    chartWeek: 'Exécutions réussies par semaine',
    // Most used PDF tools — {range}
    tableTitle: 'Outils PDF les plus utilisés — {range}',
    tableHead: {
      // Tool
      tool: 'Outil',
      // Successful
      successful: 'Réussies',
      // Failed
      failed: 'Échouées',
      // Retries
      retries: 'Nouvelles tentatives',
      // Unique visitors
      visitors: 'Visiteurs uniques',
      // Accounts
      accounts: 'Comptes',
      // Change
      change: 'Variation',
    },
    // No tool runs in this range.
    tableEmpty: 'Aucune exécution d’outil sur cette période.',
  },
  geo: {
    // Where visitors come from
    title: 'D’où viennent les visiteurs',
    // Visitors by country — {range}
    countryTitle: 'Visiteurs par pays — {range}',
    countryHead: [
      // Country
      'Pays',
      // Unique visitors
      'Visiteurs uniques',
      // Page views
      'Pages vues',
      // Successful runs
      'Exécutions réussies',
      // Failed runs
      'Exécutions échouées',
      // Most used tool
      'Outil le plus utilisé',
    ],
    // No visits in this range.
    noVisits: 'Aucune visite sur cette période.',
    // Country of the visitor’s IP address at the time of the visit (VPNs, proxies and mobile networks can show another country). “Unknown”: reserved addresses, addresses not in the database, and visits recorded before country detection was switched on (October 2026).
    note: 'Pays de l’adresse IP du visiteur au moment de la visite (les VPN, proxys et réseaux mobiles peuvent indiquer un autre pays). « Inconnu » : adresses réservées, adresses absentes de la base et visites enregistrées avant l’activation de la détection du pays (octobre 2026).',
    // IP Geolocation by DB-IP
    attribution: 'Géolocalisation IP par DB-IP',
    // Top pages
    pagesTitle: 'Pages les plus vues',
    pagesHead: [
      // Page
      'Page',
      // Views
      'Vues',
      // Share
      'Part',
    ],
    // No page views in this range.
    noViews: 'Aucune page vue sur cette période.',
    // Traffic sources (first page of a visit)
    sourcesTitle: 'Sources de trafic (première page d’une visite)',
    sourcesHead: [
      // Source
      'Source',
      // Visits
      'Visites',
      // Share
      'Part',
    ],
    // Languages (page views)
    languagesTitle: 'Langues (pages vues)',
    languagesHead: [
      // Language
      'Langue',
      // Views
      'Vues',
      // Share
      'Part',
    ],
    // Devices (visitors)
    devicesTitle: 'Appareils (visiteurs)',
    devicesHead: [
      // Device
      'Appareil',
      // Visitors
      'Visiteurs',
      // Share
      'Part',
    ],
    // No visitors in this range.
    noVisitors: 'Aucun visiteur sur cette période.',
  },
  limits: {
    // Pro limits
    title: 'Limites Pro',
    // Visitors who hit a limit
    hit: 'Visiteurs ayant atteint une limite',
    // Free users and guests
    hitHint: 'Utilisateurs Gratuit et invités',
    // …then opened Pricing
    toPricing: '…puis ouvert les Tarifs',
    // {share} of them, same day
    toPricingHint: '{share} d’entre eux, le même jour',
    // Visitors on Pricing
    pricing: 'Visiteurs sur les Tarifs',
    // for any reason
    pricingHint: 'quelle qu’en soit la raison',
    // What made people want Pro
    tableTitle: 'Ce qui a donné envie de passer à Pro',
    tableHead: [
      // Limit
      'Limite',
      // Tool
      'Outil',
      // Visitors
      'Visiteurs',
      // Guests
      'Invités',
      // Times refused
      'Refus',
      // Opened Pricing
      'Tarifs ouverts',
    ],
    // No plan limits were hit in this range.
    tableEmpty: 'Aucune limite d’offre atteinte sur cette période.',
  },
  funnel: {
    title: 'Entonnoir d’achat',
    tableTitle: 'Invitations à passer à Pro, clics sur Acheter et paiements',
    tableHead: ['Étape', 'Outil', 'Produit', 'Source', 'Nombre'],
    tableEmpty: 'Aucune étape d’achat sur cette période.',
    step: {
      paywall: 'Invitation à passer à Pro affichée',
      buy: 'Clic sur Acheter',
      checkout: 'Paiement démarré',
    },
  },
  howCounted: {
    // How these numbers are counted
    title: 'Comment ces chiffres sont comptés',
    notes: [
      // **Page view**: one page opened in a browser with JavaScript (crawlers, link previews and admin pages are not counted).
      '**Page vue** : une page ouverte dans un navigateur avec JavaScript (les robots d’indexation, les aperçus de liens et les pages d’administration ne sont pas comptés).',
      // **Session**: a series of page views by one visitor with less than 30 minutes between them (a session crossing midnight counts on both days).
      '**Session** : une série de pages vues par un même visiteur, séparées de moins de 30 minutes (une session qui traverse minuit compte sur les deux jours).',
      // **Unique visitor**: a guest is one browser (IP address + browser version) on one day; a signed-in user is one account. No cookie is used and the guests’ daily key is deleted at midnight, so a guest who returns on another day counts again (over several days the guest figure is visitor-days), and a guest who signs in counts once as a guest and once as a user that day.
      '**Visiteur unique** : un invité est un navigateur (adresse IP + version du navigateur) sur un jour ; un utilisateur connecté est un compte. Aucun cookie n’est utilisé et la clé quotidienne des invités est supprimée à minuit : un invité qui revient un autre jour est donc compté à nouveau (sur plusieurs jours, le chiffre des invités correspond à des visiteurs-jours), et un invité qui se connecte est compté une fois comme invité et une fois comme utilisateur ce jour-là.',
      // **Anonymous visitor**: a visitor who was not signed in. **Authenticated users** (“Active users”) are counted by account.
      '**Visiteur anonyme** : un visiteur qui n’était pas connecté. Les **utilisateurs authentifiés** (« Utilisateurs actifs ») sont comptés par compte.',
      // **Active user**: a registered account that opened the site while signed in during the range. **Registered users**: all accounts that exist today.
      '**Utilisateur actif** : un compte inscrit qui a ouvert le site en étant connecté pendant la période. **Utilisateurs inscrits** : tous les comptes existant aujourd’hui.',
      // **Tool run**: one finished processing job in a tool (e.g. a merge, a compression, an OCR pass, an AI answer), reported once with a random id so it is never counted twice. Opening a tool page or clicking a button is not a run; cancelled jobs are not counted. Failed runs are counted separately; a run within 10 minutes after a failure of the same tool by the same visitor is a retry.
      '**Exécution d’outil** : un traitement terminé dans un outil (p. ex. une fusion, une compression, une passe d’OCR, une réponse d’IA), signalé une seule fois avec un identifiant aléatoire pour ne jamais être compté deux fois. Ouvrir la page d’un outil ou cliquer sur un bouton n’est pas une exécution ; les traitements annulés ne sont pas comptés. Les échecs sont comptés à part ; une exécution dans les 10 minutes suivant un échec du même outil par le même visiteur est une nouvelle tentative.',
      // **Pages** are known routes only (ids, tokens and query strings are dropped). **Source**: the referring site of the first page of a visit (“Direct / unknown” when the browser sends none). **Device**: from the browser’s User-Agent, once per visitor per day.
      '**Pages** : uniquement des routes connues (identifiants, jetons et paramètres d’URL sont supprimés). **Source** : le site référent de la première page d’une visite (« Direct / inconnu » quand le navigateur n’en envoie pas). **Appareil** : d’après le User-Agent du navigateur, une fois par visiteur et par jour.',
      // **Pro limits**: a Free user or guest refused by the server — a Pro-only tool, a file over the plan’s size, or the daily AI cap — counted once per visitor, day, limit and tool (“Times refused” counts every attempt). These are not counted as failed runs. “Opened Pricing” means the same visitor viewed /pricing the same day (before or after).
      '**Limites Pro** : un utilisateur Gratuit ou un invité refusé par le serveur — outil réservé à Pro, fichier dépassant la taille de l’offre ou plafond quotidien d’IA — compté une fois par visiteur, jour, limite et outil (« Refus » compte chaque tentative). Ces refus ne sont pas comptés comme des exécutions échouées. « Tarifs ouverts » signifie que le même visiteur a consulté /pricing le même jour (avant ou après).',
      // Visitors with Global Privacy Control or Do Not Track, and visitors whose browser blocks the request, are not counted. Nothing about files is collected: no names, contents, text, sizes or options.
      'Les visiteurs avec Global Privacy Control ou Do Not Track, et ceux dont le navigateur bloque la requête, ne sont pas comptés. Rien sur les fichiers n’est collecté : ni noms, ni contenus, ni textes, ni tailles, ni options.',
      // IP addresses are kept only in the Visitor Logs (Super Admin and Admin), for 30 days; the statistics on this page keep the country, never the address.
      'Les adresses IP ne sont conservées que dans les journal des visiteurs (Super Admin et Admin), pendant 30 jours ; les statistiques de cette page conservent le pays, jamais l’adresse.',
    ],
  },
  error: {
    // Analytics could not be loaded
    title: 'Impossible de charger les statistiques',
    // The numbers could not be read from the database. Try again; if it keeps failing, check System Health.
    body: 'Les chiffres n’ont pas pu être lus dans la base de données. Réessayez ; si le problème persiste, consultez l’état du système.',
    // Try again
    retry: 'Réessayer',
  },
  // Loading analytics…
  loading: 'Chargement des statistiques…',
  logs: {
    // Visitor logs
    title: 'Journal des visiteurs',
    // One row per page view and per finished tool run, with the visitor’s public IP address and its country. Kept {days} days, then deleted. Visitors with Global Privacy Control or Do Not Track and blocked requests are not logged. A country comes from the IP address and can be wrong (VPNs, proxies, mobile networks, shared addresses).
    intro:
      'Une ligne par page vue et par exécution d’outil terminée, avec l’adresse IP publique du visiteur et son pays. Conservé {days} jours, puis supprimé. Les visiteurs avec Global Privacy Control ou Do Not Track et les requêtes bloquées ne sont pas journalisés. Le pays est déduit de l’adresse IP et peut être erroné (VPN, proxys, réseaux mobiles, adresses partagées).',
    // From
    from: 'Du',
    // To
    to: 'Au',
    // IP address
    ip: 'Adresse IP',
    // e.g. 203.0.113.
    ipPlaceholder: 'p. ex. 203.0.113.',
    // Country
    country: 'Pays',
    // All
    all: 'Tous',
    // Unknown
    unknown: 'Inconnu',
    // User type
    userType: 'Type d’utilisateur',
    // Guest
    guest: 'Invité',
    // Registered
    registered: 'Inscrit',
    // Plan
    plan: 'Offre',
    // Tool
    tool: 'Outil',
    // Status
    status: 'Statut',
    // Page view
    statusView: 'Page vue',
    // Success
    statusOk: 'Succès',
    // Failure
    statusError: 'Échec',
    // Apply
    apply: 'Appliquer',
    // Reset
    reset: 'Réinitialiser',
    // Date & time ({tz})
    colDate: 'Date et heure ({tz})',
    // IP address
    colIp: 'Adresse IP',
    // Country
    colCountry: 'Pays',
    // Device
    colDevice: 'Appareil',
    // System
    colOs: 'Système',
    // Browser
    colBrowser: 'Navigateur',
    // Came from
    colSource: 'Provenance',
    // User type
    colUserType: 'Type d’utilisateur',
    // Account
    colAccount: 'Compte',
    // Plan
    colPlan: 'Offre',
    // Page / tool
    colPage: 'Page / outil',
    // Status
    colStatus: 'Statut',
    // deleted account ({id}…)
    deletedAccount: 'compte supprimé ({id}…)',
    // No visitor activity matches these filters.
    empty: 'Aucune activité de visiteur ne correspond à ces filtres.',
    // Your own visits
    hiddenTitle: 'Vos propres visites',
    // Hidden addresses are not recorded and their rows are left out of this log; nothing is deleted. An IPv6 address hides its whole /64 block (one home line or phone). Open this page once on each of your devices and press the button: that browser also stops sending visits.
    hiddenIntro:
      'Les adresses masquées ne sont plus enregistrées et leurs lignes sont retirées de ce journal ; rien n’est supprimé. Une adresse IPv6 masque tout son bloc /64 (une box ou un téléphone). Ouvrez cette page une fois sur chacun de vos appareils et appuyez sur le bouton : ce navigateur cesse aussi d’envoyer des visites.',
    // This device’s address:
    yourAddress: 'Adresse de cet appareil :',
    // Hide this device’s address
    hideMine: 'Masquer l’adresse de cet appareil',
    // Hide
    hideIp: 'Masquer',
    // Hide {address} from the visitor log and stop recording it? Other people using this address are hidden too.
    hideIpConfirm:
      'Masquer {address} du journal des visiteurs et ne plus l’enregistrer ? Les autres personnes utilisant cette adresse sont aussi masquées.',
    // Hidden addresses:
    hiddenList: 'Adresses masquées :',
    // none yet.
    hiddenNone: 'aucune pour l’instant.',
    // Show again
    showAgain: 'Afficher à nouveau',
    // Only the IP address Apache received the request from is used (never a header the browser can set).
    footer:
      'Seule l’adresse IP depuis laquelle Apache a reçu la requête est utilisée (jamais un en-tête que le navigateur peut définir).',
  },
};

export default adminAnalytics;
