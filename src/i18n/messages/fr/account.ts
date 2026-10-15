import type { DeepPartial } from '@/i18n/format';
import type { Messages } from '../en';

const account: DeepPartial<Messages['account']> = {
  signIn: {
    meta: {
      title: 'Connexion',
      description: 'Connectez-vous à votre compte PDF NOVA.',
    },
    title: 'Connexion',
    intro: 'Bon retour parmi nous. Dans tous les cas, vos fichiers restent dans votre navigateur.',
    verified: 'Votre adresse e-mail est vérifiée. Connectez-vous pour continuer.',
    passwordChanged: 'Votre mot de passe a été modifié. Connectez-vous avec le nouveau.',
    footer: 'Nouveau sur PDF NOVA ?',
    footerLink: 'Créer un compte',
  },
  signUp: {
    meta: {
      title: 'Créer un compte',
      description: 'Créez un compte PDF NOVA gratuit.',
    },
    title: 'Créer un compte',
    intro:
      'Gratuit, avec n’importe quelle adresse e-mail. Tous les outils gratuits fonctionnent aussi sans compte.',
    footer: 'Vous avez déjà un compte ?',
    footerLink: 'Se connecter',
  },
  forgotPassword: {
    meta: {
      title: 'Réinitialiser le mot de passe',
      description: 'Réinitialisez le mot de passe de votre compte PDF NOVA.',
    },
    title: 'Réinitialiser le mot de passe',
    intro:
      'Saisissez votre adresse e-mail : nous vous enverrons un lien pour choisir un nouveau mot de passe.',
    unavailableIntro:
      'La réinitialisation du mot de passe par e-mail n’est pas encore disponible sur ce site, car il ne peut pas envoyer d’e-mails.',
    unavailableBody:
      'Si vous ne parvenez pas à vous connecter, vous pouvez créer un nouveau compte avec une autre adresse e-mail. Les outils gratuits continuent de fonctionner sans compte.',
    backToSignIn: 'Retour à la connexion',
  },
  resetPassword: {
    meta: {
      title: 'Choisir un nouveau mot de passe',
      description: 'Choisissez un nouveau mot de passe pour votre compte PDF NOVA.',
    },
    title: 'Choisir un nouveau mot de passe',
    intro: 'Choisissez un mot de passe que vous n’utilisez nulle part ailleurs.',
    linkExpired: 'Ce lien a expiré ou a déjà été utilisé.',
    unavailableIntro:
      'La réinitialisation du mot de passe par e-mail n’est pas encore disponible sur ce site.',
    requestNewLink: 'Demander un nouveau lien',
    backToSignIn: 'Retour à la connexion',
  },
  page: {
    meta: {
      title: 'Compte',
      description: 'Votre compte PDF NOVA : profil, offre, modes de connexion, sessions et sécurité.',
    },
    notConfigured: {
      title: 'Compte',
      body: 'Les comptes ne sont pas encore configurés sur ce site. Tous les outils gratuits fonctionnent sans compte, et vos fichiers restent dans votre navigateur.',
      browseTools: 'Parcourir les outils',
    },
    eyebrow: 'Compte',
    heading: 'Votre compte',
    intro:
      'Gérez votre profil, vos modes de connexion et vos appareils. Les outils gratuits continuent de fonctionner sans connexion.',
    plan: {
      title: 'Offre',
      description: 'Ce que comprend votre compte.',
      current: 'Offre actuelle',
      subscription: 'Abonnement',
      noSubscription: 'Aucun abonnement — les paiements ne sont pas encore activés.',
      devices: 'Appareils',
      devicesLimit: 'Jusqu’à {count} appareils peuvent être connectés en même temps.',
      compare: 'Comparer les offres',
    },
    notAvailable: 'Pas encore disponible',
    cloudDrives: {
      title: 'Services de stockage cloud',
      description: 'Google Drive, Dropbox, OneDrive et SharePoint.',
      body: 'Ouvrez des fichiers depuis vos propres services de stockage et enregistrez-y vos résultats. Les fichiers passent directement entre ce navigateur et le service, jamais par PDF NOVA. Une connexion dure jusqu’à ce que vous la coupiez ou fermiez l’onglet.',
      notConfigured: 'Aucun service de stockage cloud n’est encore configuré sur ce site.',
    },
    storage: {
      title: 'Espace de stockage utilisé',
      description: 'Stockage dans le cloud pour vos documents.',
      body: 'PDF NOVA ne stocke pas encore de documents pour les comptes : il n’y a donc rien à mesurer. Vos fichiers restent dans ce navigateur, sauf si vous utilisez un outil cloud, qui les supprime peu après le traitement.',
    },
    billing: {
      title: 'Facturation',
      description: 'Factures et moyen de paiement.',
      body: 'Les paiements ne sont pas encore activés. Vous n’êtes pas facturé et aucune information de paiement n’est enregistrée.',
    },
    signOut: {
      title: 'Se déconnecter',
      body: 'Met fin à la session dans ce navigateur uniquement.',
    },
  },
};

export default account;
