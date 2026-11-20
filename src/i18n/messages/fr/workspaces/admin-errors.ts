import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/admin-errors.ts). Missing or '' keys fall back to English. */
const adminErrors: DeepPartial<WorkspaceMessages['admin-errors']> = {
  admin: {
    // Accounts are not set up.
    accountsOff: 'Les comptes ne sont pas configurés.',
    // Sign in first.
    signIn: "Connectez-vous d'abord.",
    // For this action your sign-in must be less than {minutes} minutes old. Sign out, sign in again, then retry.
    signInAgain:
      'Pour cette action, votre connexion doit dater de moins de {minutes} minutes. Déconnectez-vous, reconnectez-vous, puis réessayez.',
    // Turn on two-factor sign-in to use the admin dashboard.
    needs2fa: "Activez la connexion à deux facteurs pour utiliser le tableau de bord d'administration.",
    // Access denied.
    denied: 'Accès refusé.',
    // Your admin role does not allow this.
    roleNotAllowed: "Votre rôle d'administrateur ne permet pas cette action.",
    // Request too large.
    tooLarge: 'Requête trop volumineuse.',
    // Expected JSON.
    expectedJson: 'JSON attendu.',
    // Expected a JSON object.
    expectedObject: 'Objet JSON attendu.',
    // Unknown action.
    unknownAction: 'Action inconnue.',
    // Unknown payment.
    unknownPayment: 'Paiement inconnu.',
    // Give a reason for the refund.
    refundReason: 'Indiquez un motif pour le remboursement.',
    // Only a paid, not yet refunded payment can be refunded.
    refundNotPayable: 'Seul un paiement réglé et pas encore remboursé peut être remboursé.',
    // Stripe is not configured.
    stripeOff: "Stripe n'est pas configuré.",
    // Stripe refused the refund.
    stripeRefused: 'Stripe a refusé le remboursement.',
    // Invalid path.
    invalidPath: 'Chemin invalide.',
    // Slug: lowercase letters, digits and hyphens only (at most 80).
    slugInvalid: "Slug : lettres minuscules, chiffres et traits d'union uniquement (80 au maximum).",
    // This page is not editable here.
    pageNotEditable: "Cette page n'est pas modifiable ici.",
    // Unknown content type.
    unknownContentType: 'Type de contenu inconnu.',
    // Unknown language.
    unknownLanguage: 'Langue inconnue.',
    // Save a draft first.
    saveDraftFirst: "Enregistrez d'abord un brouillon.",
    // Nothing to change.
    nothingToChange: 'Rien à modifier.',
    // Unknown tool.
    unknownTool: 'Outil inconnu.',
    // Unknown placement.
    unknownPlacement: 'Emplacement inconnu.',
    // This setting has no operations.
    noOperations: "Ce réglage n'a pas d'opérations.",
    // Unknown setting.
    unknownSetting: 'Réglage inconnu.',
    // Invalid value.
    invalidValue: 'Valeur invalide.',
    // No such ticket.
    noSuchTicket: 'Ticket introuvable.',
    // Unknown status.
    unknownStatus: 'Statut inconnu.',
    // Unknown priority.
    unknownPriority: 'Priorité inconnue.',
    // Unknown category.
    unknownCategory: 'Catégorie inconnue.',
    // Choose an active admin who can answer tickets.
    chooseAssignee: 'Choisissez un administrateur actif pouvant répondre aux tickets.',
    // Enter the account email.
    enterEmail: "Saisissez l'e-mail du compte.",
    // Unknown role.
    unknownRole: 'Rôle inconnu.',
    // Missing member.
    missingMember: 'Membre manquant.',
    // The last active Super Admin cannot be removed, disabled or demoted.
    lastSuperAdmin: 'Le dernier Super Admin actif ne peut être ni retiré, ni désactivé, ni rétrogradé.',
    // No account uses this email. The person must sign up first.
    noAccountEmail: "Aucun compte n'utilise cet e-mail. La personne doit d'abord s'inscrire.",
    // This account has not confirmed its email address yet.
    emailUnconfirmed: "Ce compte n'a pas encore confirmé son adresse e-mail.",
    // You cannot change your own access.
    cannotChangeOwn: 'Vous ne pouvez pas modifier votre propre accès.',
    // This person is not on the admin team.
    notOnTeam: "Cette personne ne fait pas partie de l'équipe d'administration.",
    // No such user.
    noSuchUser: 'Utilisateur introuvable.',
    // You cannot suspend your own account.
    cannotSuspendSelf: 'Vous ne pouvez pas suspendre votre propre compte.',
    // Only a Super Admin can suspend an admin.
    onlySuperSuspendAdmin: 'Seul un Super Admin peut suspendre un administrateur.',
    // Only a Super Admin can sign out an admin.
    onlySuperRevokeAdmin: 'Seul un Super Admin peut déconnecter un administrateur.',
    // Give a reason for the suspension.
    suspendReason: 'Indiquez un motif pour la suspension.',
    // Missing session.
    missingSession: 'Session manquante.',
    // That session has already ended.
    sessionEnded: 'Cette session est déjà terminée.',
    // Unknown plan.
    unknownPlan: 'Offre inconnue.',
    // Give a reason for the plan change.
    planReason: "Indiquez un motif pour le changement d'offre.",
    // {key}: expected true or false
    settingBool: '{key} : true ou false attendu',
    // {key}: expected a whole number from 0 to 100000, or empty
    settingCap: '{key} : nombre entier de 0 à 100000, ou vide, attendu',
    // {key}: expected text
    settingText: '{key} : texte attendu',
    // {key}: expected an object
    settingObject: '{key} : objet attendu',
    // {key}: bad tool id "{id}"
    settingToolId: "{key} : identifiant d'outil incorrect « {id} »",
    // {key}: expected a message per tool
    settingToolMessage: '{key} : un message par outil est attendu',
    // {key}: bad model id "{id}"
    settingModelId: '{key} : identifiant de modèle incorrect « {id} »',
    // {key}: {model}: prices must be numbers from 0 to 1000
    settingPrices: '{key} : {model} : les prix doivent être des nombres de 0 à 1000',
    // {key}: enabled: expected true or false
    settingAdsEnabled: '{key} : enabled : true ou false attendu',
    // {key}: placements: expected an object
    settingPlacements: '{key} : placements : objet attendu',
    // {key}: unknown placement "{name}"
    settingPlacement: '{key} : emplacement inconnu « {name} »',
    // {key}: {name}: enabled must be true or false
    settingPlacementEnabled: '{key} : {name} : enabled doit valoir true ou false',
    // {key}: {name}: the ad unit id is the number from AdSense (data-ad-slot, digits only)
    settingSlot:
      "{key} : {name} : l'identifiant du bloc d'annonces est le numéro fourni par AdSense (data-ad-slot, chiffres uniquement)",
    // {key}: {name}: enter the ad unit id before switching it on
    settingSlotNeeded: "{key} : {name} : saisissez l'identifiant du bloc d'annonces avant de l'activer",
    // {key}: unknown setting
    settingUnknown: '{key} : réglage inconnu',
    // Title: expected text.
    titleInvalid: 'Titre : texte attendu.',
    // Title: at most {max} characters (now {length}).
    titleTooLong: 'Titre : {max} caractères au maximum (actuellement {length}).',
    // Description: expected text.
    descriptionInvalid: 'Description : texte attendu.',
    // Description: at most {max} characters (now {length}).
    descriptionTooLong: 'Description : {max} caractères au maximum (actuellement {length}).',
    // Image URL: expected text.
    imageUrlInvalid: "URL de l'image : texte attendu.",
    // Image URL: at most {max} characters (now {length}).
    imageUrlTooLong: "URL de l'image : {max} caractères au maximum (actuellement {length}).",
    // H1: expected text.
    h1Invalid: 'H1 : texte attendu.',
    // H1: at most {max} characters (now {length}).
    h1TooLong: 'H1 : {max} caractères au maximum (actuellement {length}).',
    // Intro: expected text.
    introInvalid: 'Introduction : texte attendu.',
    // Intro: at most {max} characters (now {length}).
    introTooLong: 'Introduction : {max} caractères au maximum (actuellement {length}).',
    // Body: expected text.
    bodyInvalid: 'Corps du texte : texte attendu.',
    // Body: at most {max} characters (now {length}).
    bodyTooLong: 'Corps du texte : {max} caractères au maximum (actuellement {length}).',
    // How-to step {n}: expected text.
    howToStepInvalid: "Étape {n} du mode d'emploi : texte attendu.",
    // How-to step {n}: at most {max} characters (now {length}).
    howToStepTooLong: "Étape {n} du mode d'emploi : {max} caractères au maximum (actuellement {length}).",
    // FAQ {n} question: expected text.
    faqQuestionInvalid: 'Question {n} de la FAQ : texte attendu.',
    // FAQ {n} question: at most {max} characters (now {length}).
    faqQuestionTooLong: 'Question {n} de la FAQ : {max} caractères au maximum (actuellement {length}).',
    // FAQ {n} answer: expected text.
    faqAnswerInvalid: 'Réponse {n} de la FAQ : texte attendu.',
    // FAQ {n} answer: at most {max} characters (now {length}).
    faqAnswerTooLong: 'Réponse {n} de la FAQ : {max} caractères au maximum (actuellement {length}).',
    // {field}: expected text.
    homeTextInvalid: '{field} : texte attendu.',
    // {field}: at most {max} characters (now {length}).
    homeTextTooLong: '{field} : {max} caractères au maximum (actuellement {length}).',
    // Image URL: use an https:// address or a path on this site starting with "/".
    imageUrlBad:
      "URL de l'image : utilisez une adresse https:// ou un chemin de ce site commençant par « / ».",
    // {field}: expected true or false.
    contentBool: '{field} : true ou false attendu.',
    // Expected an object.
    contentObject: 'Objet attendu.',
    // How-to: expected a list.
    howToList: "Mode d'emploi : liste attendue.",
    // How-to: at most 12 steps.
    howToTooMany: "Mode d'emploi : 12 étapes au maximum.",
    // FAQ: expected a list.
    faqList: 'FAQ : liste attendue.',
    // FAQ {n}: both the question and the answer are required.
    faqBoth: 'FAQ {n} : la question et la réponse sont toutes deux obligatoires.',
    // FAQ: at most 20 questions.
    faqTooMany: 'FAQ : 20 questions au maximum.',
    // Unknown homepage text "{key}".
    homeUnknown: "Texte de page d'accueil inconnu « {key} ».",
    // Title is required.
    titleRequired: 'Le titre est obligatoire.',
    // Description is required.
    descriptionRequired: 'La description est obligatoire.',
    // Body is required.
    bodyRequired: 'Le corps du texte est obligatoire.',
    // You cannot delete your own account here. Use Account → Delete account.
    cannotDeleteSelf:
      'Vous ne pouvez pas supprimer votre propre compte ici. Utilisez Compte → Supprimer le compte.',
    // Remove this person from the admin team first.
    deleteAdminFirst: 'Retirez d’abord cette personne de l’équipe d’administration.',
    // Give a reason for deleting the account.
    deleteReason: 'Indiquez un motif pour la suppression du compte.',
    // This account has a running subscription. Cancel it in Stripe first, then delete the account.
    deleteHasSubscription:
      'Ce compte a un abonnement en cours. Annulez-le d’abord dans Stripe, puis supprimez le compte.',
    // Enter a valid email address.
    emailInvalid: 'Saisissez une adresse e-mail valide.',
    // Give a reason for blocking the email.
    blockReason: 'Indiquez un motif pour le blocage de l’e-mail.',
    // This email is not blocked.
    notBlocked: 'Cet e-mail n’est pas bloqué.',
  },
};

export default adminErrors;
