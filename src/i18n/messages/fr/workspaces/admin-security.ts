import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translations of ../../en/workspaces/admin-security.ts. Missing or '' keys fall back to English. */
const adminSecurity: DeepPartial<WorkspaceMessages['admin-security']> = {
  title: 'Sécurité',
  intro: 'Compteurs des événements liés à la sécurité, alertes et état des protections.',
  privacy:
    "Compteurs uniquement : aucune adresse IP, aucun e-mail ni aucune donnée de document n'est enregistré. Conservation : 90 jours.",
  alerts: {
    title: 'Alertes',
    none: "Aucune alerte. Tous les compteurs sont sous leur seuil aujourd'hui et les protections ci-dessous sont configurées.",
    threshold: "{label} : {count} aujourd'hui (alerte au-delà de {threshold}).",
    capacity: "{label} : {count} aujourd'hui (toute occurrence déclenche une alerte).",
    turnstileMissing:
      "Turnstile (contrôle anti-robot) n'est pas configuré : l'inscription et les formulaires de contact n'ont pas de contrôle anti-robot.",
    adminWithout2fa:
      '{count} administrateur(s) actif(s) sans 2FA. Activez-la dans la sécurité de leur compte.',
  },
  counters: {
    title: 'Événements',
    head: { event: 'Événement', today: "Aujourd'hui", d7: '7 jours', d30: '30 jours', last: 'Dernier' },
    never: 'jamais',
  },
  chart: {
    title: '30 derniers jours',
    label:
      'Connexions échouées, limitations de débit, échecs du contrôle anti-robot, spams bloqués et requêtes admin refusées',
  },
  errors: {
    title: 'Erreurs de traitement par code (7 jours)',
    head: { code: "Code d'erreur", count: 'Nombre' },
    empty: 'Aucune erreur de traitement côté serveur ces 7 derniers jours.',
  },
  audit: {
    title: 'Actions admin refusées ou en échec',
    head: { time: 'Heure', admin: 'Admin', action: 'Action', result: 'Résultat' },
    empty: 'Aucune action admin refusée ou en échec enregistrée.',
    result: { denied: 'refusée', error: 'erreur' },
  },
  config: {
    title: 'Configuration',
    turnstile: 'Contrôle anti-robot Turnstile',
    smtp: "Envoi d'e-mails (SMTP)",
    admins: 'Administrateurs actifs avec 2FA',
    on: 'Activé',
    off: 'Désactivé',
    notConfigured: 'Non configuré',
    adminsValue: '{with} sur {total}',
    noAdmins: 'Aucun administrateur actif',
  },
  events: {
    signin_failed: {
      label: 'Connexions échouées',
      hint: 'Mot de passe erroné ou e-mail inconnu à la connexion.',
    },
    signin_locked: { label: 'Connexions verrouillées', hint: "Connexion refusée après trop d'échecs." },
    twofactor_failed: { label: 'Codes 2FA échoués', hint: 'Code 2FA ou code de secours erroné.' },
    rate_limited: { label: 'Requêtes limitées', hint: 'Requêtes refusées par une limite de débit.' },
    captcha_failed: { label: 'Anti-robot échoué', hint: 'Contrôle anti-robot absent ou rejeté.' },
    captcha_unavailable: {
      label: 'Anti-robot injoignable',
      hint: 'Cloudflare est injoignable ; la requête a été acceptée.',
    },
    spam_blocked: { label: 'Spam bloqué', hint: 'Champ caché rempli ou formulaire envoyé trop vite.' },
    origin_rejected: {
      label: "Requêtes d'origine étrangère",
      hint: "Requête modifiant l'état sans Origin autorisée.",
    },
    admin_denied: {
      label: 'Accès admin refusé',
      hint: 'Page ou API admin ouverte sans rôle, 2FA ou session.',
    },
    upload_rejected: { label: 'Envois rejetés', hint: 'Trop volumineux, mauvais type ou contenu.' },
    processing_error: {
      label: 'Erreurs de traitement',
      hint: "Échec d'une conversion, d'un traitement ou d'un appel IA côté serveur.",
    },
    capacity_full: {
      label: 'Serveur occupé',
      hint: 'Requête refusée car trop de tâches étaient déjà en cours.',
    },
    account_security_change: {
      label: 'Changements de sécurité de compte',
      hint: 'Mot de passe modifié ou réinitialisé, 2FA activée ou désactivée, sessions révoquées.',
    },
    blocked_email: {
      label: 'E-mail bloqué utilisé',
      hint: "Inscription ou ticket refusé car l'adresse est bloquée.",
    },
  },
};

export default adminSecurity;
