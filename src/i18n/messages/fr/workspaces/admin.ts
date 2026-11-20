import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin.ts). Missing or '' keys fall back to English. */
const admin: DeepPartial<WorkspaceMessages['admin']> = {
  meta: {
    // Admin
    title: 'Administration',
  },
  gate: {
    // Accounts are not set up
    accountsOffTitle: 'Les comptes ne sont pas configurés',
    // The admin dashboard needs accounts (AUTH_SECRET in the server .env).
    accountsOffBody:
      'Le tableau de bord d’administration nécessite les comptes (AUTH_SECRET dans le .env du serveur).',
    // Access denied
    deniedTitle: 'Accès refusé',
    // This account does not have access to the PDF NOVA admin dashboard.
    deniedBody: 'Ce compte n’a pas accès au tableau de bord d’administration de PDF NOVA.',
    // Back to PDF NOVA
    backHome: 'Retour à PDF NOVA',
    // Two-factor sign-in required
    needs2faTitle: 'Connexion à deux facteurs obligatoire',
    // Every admin account must use two-factor sign-in (an authenticator app). Turn it on in your account, then sign in again.
    needs2faBody:
      'Chaque compte administrateur doit utiliser la connexion à deux facteurs (une application d’authentification). Activez-la dans votre compte, puis reconnectez-vous.',
    // Open account security
    openSecurity: 'Ouvrir la sécurité du compte',
  },
  shell: {
    // Admin
    sidebar: 'Administration',
    // Admin dashboard
    home: 'Tableau de bord d’administration',
    // ADMIN
    badge: 'ADMIN',
    // Production
    production: 'Production',
    // Development
    development: 'Développement',
    // Changes here affect the live site and are audited.
    warning: 'Les modifications faites ici s’appliquent au site en ligne et sont journalisées.',
    // Account
    account: 'Compte',
    // Admin language
    language: 'Langue de l’administration',
  },
  nav: {
    // Dashboard
    dashboard: 'Tableau de bord',
    // Users
    users: 'Utilisateurs',
    // Subscriptions
    subscriptions: 'Abonnements',
    // AI & APIs
    ai: 'IA et API',
    // PDF Tools
    tools: 'Outils PDF',
    // Processing Jobs
    jobs: 'Traitements',
    // Cloud Storage
    storage: 'Stockage cloud',
    // Advertising
    advertising: 'Publicité',
    // Content & SEO
    content: 'Contenu et SEO',
    // Support
    support: 'Assistance',
    // Analytics
    analytics: 'Statistiques',
    // Visitor Logs
    visitors: 'Journal des visiteurs',
    // System Health
    health: 'État du système',
    // Security
    security: 'Sécurité',
    // Audit Logs
    audit: 'Journal d’audit',
    // Admin Team
    team: 'Équipe d’administration',
    // Settings
    settings: 'Paramètres',
  },
  roles: {
    // Super Admin
    SUPER_ADMIN: 'Super administrateur',
    // Admin
    ADMIN: 'Administrateur',
    // Billing manager
    BILLING_MANAGER: 'Responsable facturation',
    // Support agent
    SUPPORT_AGENT: 'Agent d’assistance',
    // Content editor
    CONTENT_EDITOR: 'Éditeur de contenu',
    // Read-only analyst
    READ_ONLY_ANALYST: 'Analyste (lecture seule)',
  },
  ticketStatus: {
    // Open
    open: 'Ouverte',
    // In progress
    in_progress: 'En cours',
    // Waiting for customer
    waiting_customer: 'En attente du client',
    // Resolved
    resolved: 'Résolue',
    // Closed
    closed: 'Fermée',
  },
  ui: {
    // No access
    noAccessTitle: 'Pas d’accès',
    // Your admin role does not include this module. Ask a Super Admin if you need it.
    noAccessBody:
      'Votre rôle d’administration n’inclut pas ce module. Demandez-le à un super administrateur si vous en avez besoin.',
    // Nothing yet.
    nothingYet: 'Rien pour l’instant.',
    // Date range
    dateRange: 'Période',
    // 7 days
    range7: '7 jours',
    // 30 days
    range30: '30 jours',
    // 90 days
    range90: '90 jours',
    // new this period
    newThisPeriod: 'nouveau sur la période',
    // {pct}% vs previous period
    vsPrevious: '{pct} % par rapport à la période précédente',
    // {label}: {total} in total
    chartLabel: '{label} : {total} au total',
    // {day}: {value}
    barTitle: '{day} : {value}',
    // {day}: {value} ({errors} errors)
    barTitleErrors: '{day} : {value} ({errors} erreurs)',
    // No data in this range
    chartEmpty: 'Aucune donnée sur cette période',
    // {total} total · peak {peak}/day
    chartTotal: '{total} au total · pic {peak}/jour',
    results: {
      // one: {count} result
      one: '{count} résultat',
      // other: {count} results
      other: '{count} résultats',
    },
    // page {page} of {pages}
    pageOf: 'page {page} sur {pages}',
    // Previous
    previous: 'Précédent',
    // Next
    next: 'Suivant',
    // Unknown
    unknownCountry: 'Inconnu',
    // —
    none: '—',
    // Actions
    actions: 'Actions',
    // Open
    open: 'Ouvrir',
  },
  actions: {
    // Cancel
    cancel: 'Annuler',
    // Confirm
    confirm: 'Confirmer',
    // Working…
    working: 'En cours…',
    // Saving…
    saving: 'Enregistrement…',
    // Saved.
    saved: 'Enregistré.',
    // Request failed ({status}).
    requestFailed: 'La requête a échoué ({status}).',
    // Network error. Nothing was changed.
    networkError: 'Erreur réseau. Rien n’a été modifié.',
  },
};

export default admin;
