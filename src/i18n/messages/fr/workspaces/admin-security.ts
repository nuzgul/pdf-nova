import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-security.ts). Missing or '' keys fall back to English. */
const adminSecurity: DeepPartial<WorkspaceMessages['admin-security']> = {
  // Security
  title: 'Sécurité',
  // Counters of security-relevant events, alerts and the state of the protections.
  intro: 'Compteurs des événements liés à la sécurité, alertes et état des protections.',
  // Counts only: no IP addresses, e-mails or document data are stored. Kept 90 days.
  privacy:
    "Compteurs uniquement : aucune adresse IP, aucun e-mail ni aucune donnée de document n'est enregistré. Conservation : 90 jours.",
  alerts: {
    // Alerts
    title: 'Alertes',
    // No alerts. Every counter is within its threshold today and the protections below are configured.
    none: "Aucune alerte. Tous les compteurs sont sous leur seuil aujourd'hui et les protections ci-dessous sont configurées.",
    // {label}: {count} today (alert above {threshold}).
    threshold: "{label} : {count} aujourd'hui (alerte au-delà de {threshold}).",
    // {label}: {count} today (any occurrence raises an alert).
    capacity: "{label} : {count} aujourd'hui (toute occurrence déclenche une alerte).",
    // Turnstile (bot check) is not configured: sign-up and contact forms have no bot check.
    turnstileMissing:
      "Turnstile (contrôle anti-robot) n'est pas configuré : l'inscription et les formulaires de contact n'ont pas de contrôle anti-robot.",
    // {count} active admin(s) without 2FA. Turn it on in their account security.
    adminWithout2fa:
      '{count} administrateur(s) actif(s) sans 2FA. Activez-la dans la sécurité de leur compte.',
  },
  counters: {
    // Events
    title: 'Événements',
    head: {
      // Event
      event: 'Événement',
      // Today
      today: "Aujourd'hui",
      // 7 days
      d7: '7 jours',
      // 30 days
      d30: '30 jours',
      // Last seen
      last: 'Dernier',
    },
    // never
    never: 'jamais',
  },
  chart: {
    // Last 30 days
    title: '30 derniers jours',
    // Failed sign-ins, rate limits, bot-check failures, spam blocks and refused admin requests
    label:
      'Connexions échouées, limitations de débit, échecs du contrôle anti-robot, spams bloqués et requêtes admin refusées',
  },
  errors: {
    // Processing errors by code (7 days)
    title: 'Erreurs de traitement par code (7 jours)',
    head: {
      // Error code
      code: "Code d'erreur",
      // Count
      count: 'Nombre',
    },
    // No server-side processing errors in the last 7 days.
    empty: 'Aucune erreur de traitement côté serveur ces 7 derniers jours.',
  },
  audit: {
    // Refused or failed admin actions
    title: 'Actions admin refusées ou en échec',
    head: {
      // Time
      time: 'Heure',
      // Admin
      admin: 'Admin',
      // Action
      action: 'Action',
      // Result
      result: 'Résultat',
    },
    // No refused or failed admin actions recorded.
    empty: 'Aucune action admin refusée ou en échec enregistrée.',
    result: {
      // denied
      denied: 'refusée',
      // error
      error: 'erreur',
    },
  },
  config: {
    // Configuration
    title: 'Configuration',
    // Turnstile bot check
    turnstile: 'Contrôle anti-robot Turnstile',
    // E-mail sending (SMTP)
    smtp: "Envoi d'e-mails (SMTP)",
    // Active admins with 2FA
    admins: 'Administrateurs actifs avec 2FA',
    // On
    on: 'Activé',
    // Off
    off: 'Désactivé',
    // Not configured
    notConfigured: 'Non configuré',
    // {with} of {total}
    adminsValue: '{with} sur {total}',
    // No active admins
    noAdmins: 'Aucun administrateur actif',
  },
  events: {
    signin_failed: {
      // Failed sign-ins
      label: 'Connexions échouées',
      // Wrong password or unknown e-mail on sign-in.
      hint: 'Mot de passe erroné ou e-mail inconnu à la connexion.',
    },
    signin_locked: {
      // Locked sign-ins
      label: 'Connexions verrouillées',
      // Sign-in refused after too many failures.
      hint: "Connexion refusée après trop d'échecs.",
    },
    twofactor_failed: {
      // Failed 2FA codes
      label: 'Codes 2FA échoués',
      // Wrong 2FA or backup code.
      hint: 'Code 2FA ou code de secours erroné.',
    },
    rate_limited: {
      // Rate-limited requests
      label: 'Requêtes limitées',
      // Requests refused by a rate limit.
      hint: 'Requêtes refusées par une limite de débit.',
    },
    captcha_failed: {
      // Bot check failed
      label: 'Anti-robot échoué',
      // Bot check missing or rejected.
      hint: 'Contrôle anti-robot absent ou rejeté.',
    },
    captcha_unavailable: {
      // Bot check unreachable
      label: 'Anti-robot injoignable',
      // Cloudflare could not be reached; the request was let through.
      hint: 'Cloudflare est injoignable ; la requête a été acceptée.',
    },
    spam_blocked: {
      // Spam blocked
      label: 'Spam bloqué',
      // Hidden form field filled or form sent too fast.
      hint: 'Champ caché rempli ou formulaire envoyé trop vite.',
    },
    origin_rejected: {
      // Foreign-origin requests
      label: "Requêtes d'origine étrangère",
      // State-changing request without an allowed Origin.
      hint: "Requête modifiant l'état sans Origin autorisée.",
    },
    admin_denied: {
      // Admin access denied
      label: 'Accès admin refusé',
      // Admin page or API opened without role, 2FA or session.
      hint: 'Page ou API admin ouverte sans rôle, 2FA ou session.',
    },
    upload_rejected: {
      // Uploads rejected
      label: 'Envois rejetés',
      // Too large, wrong type or content.
      hint: 'Trop volumineux, mauvais type ou contenu.',
    },
    processing_error: {
      // Processing errors
      label: 'Erreurs de traitement',
      // A server-side conversion, processing or AI call failed.
      hint: "Échec d'une conversion, d'un traitement ou d'un appel IA côté serveur.",
    },
    capacity_full: {
      // Server busy
      label: 'Serveur occupé',
      // Request refused because too many jobs were already running.
      hint: 'Requête refusée car trop de tâches étaient déjà en cours.',
    },
    account_security_change: {
      // Account security changes
      label: 'Changements de sécurité de compte',
      // Password changed or reset, 2FA turned on or off, sessions revoked.
      hint: 'Mot de passe modifié ou réinitialisé, 2FA activée ou désactivée, sessions révoquées.',
    },
    blocked_email: {
      // Blocked e-mail used
      label: 'E-mail bloqué utilisé',
      // Sign-up or ticket refused because the address is blocked.
      hint: "Inscription ou ticket refusé car l'adresse est bloquée.",
    },
  },
};

export default adminSecurity;
