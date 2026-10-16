import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** fr: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/support.ts). Missing or '' keys fall back to English. */
const support: DeepPartial<WorkspaceMessages['support']> = {
  meta: {
    // Help & Support
    title: 'Aide et assistance',
    // Contact the PDF NOVA team: ask a question or report a problem, and follow the answers to your support tickets.
    description:
      'Contactez l’équipe PDF NOVA : posez une question ou signalez un problème, et suivez les réponses à vos demandes d’assistance.',
    // Support ticket {ref}
    ticketTitle: 'Demande d’assistance {ref}',
  },
  page: {
    // Help & Support
    eyebrow: 'Aide et assistance',
    // How can we help?
    heading: 'Comment pouvons-nous vous aider ?',
    // Ask a question or tell us about a problem. No account is needed: we reply by email and on your ticket page.
    intro:
      'Posez une question ou signalez un problème. Aucun compte n’est nécessaire : nous répondons par e-mail et sur la page de votre demande.',
    // The support form is not available on this site right now. Please email {email} instead.
    notConfigured:
      'Le formulaire d’assistance n’est pas disponible sur ce site pour le moment. Écrivez plutôt à {email}.',
    // Prefer email? Write to {email}.
    emailUs: 'Vous préférez l’e-mail ? Écrivez à {email}.',
    // Never send passwords. Attach a document only if it helps us understand the problem, and remove anything confidential first.
    privacy:
      'N’envoyez jamais de mot de passe. Joignez un document seulement s’il nous aide à comprendre le problème, et retirez d’abord tout ce qui est confidentiel.',
  },
  form: {
    // Send a request
    title: 'Envoyer une demande',
    // Name
    name: 'Nom',
    // Email
    email: 'E-mail',
    // We reply to the email address of your account.
    emailAccount: 'Nous répondons à l’adresse e-mail de votre compte.',
    // Subject
    subject: 'Objet',
    // Topic
    category: 'Sujet',
    // Message
    message: 'Message',
    // What did you do, what did you expect and what happened? Up to {max} characters.
    messageHint: 'Qu’avez-vous fait, qu’attendiez-vous et que s’est-il passé ? Jusqu’à {max} caractères.',
    // Attachment (optional)
    attachment: 'Pièce jointe (facultatif)',
    // One PDF, PNG, JPEG or TXT file, up to {size} MB.
    attachmentHint: 'Un fichier PDF, PNG, JPEG ou TXT, jusqu’à {size} Mo.',
    // Leave this field empty
    honeypot: 'Laissez ce champ vide',
    // Send request
    submit: 'Envoyer la demande',
    // Sending…
    sending: 'Envoi…',
    // Request sent
    successTitle: 'Demande envoyée',
    // Your ticket number is {ref}.
    successRef: 'Votre numéro de demande est {ref}.',
    // We sent a confirmation to {email}.
    successEmailed: 'Nous avons envoyé une confirmation à {email}.',
    // We sent a confirmation with a private link to this ticket to {email}. Keep that email: the link is how you follow the conversation.
    successGuestEmailed:
      'Nous avons envoyé à {email} une confirmation avec un lien privé vers cette demande. Conservez cet e-mail : ce lien vous permet de suivre la conversation.',
    // No confirmation email could be sent right now. You can follow this ticket in My support tickets.
    successNoEmail:
      'Aucun e-mail de confirmation n’a pu être envoyé pour le moment. Vous pouvez suivre cette demande dans Mes demandes d’assistance.',
    // The confirmation email could not be sent, so you will not receive a link to this ticket. Keep this number and mention it if you write to {email}.
    successGuestNoEmail:
      'L’e-mail de confirmation n’a pas pu être envoyé : vous ne recevrez donc pas de lien vers cette demande. Notez ce numéro et indiquez-le si vous écrivez à {email}.',
    // Could not reach the server. Check your connection and try again.
    networkError: 'Impossible de joindre le serveur. Vérifiez votre connexion et réessayez.',
    // Open the ticket
    viewTicket: 'Ouvrir la demande',
    // Send another request
    another: 'Envoyer une autre demande',
  },
  categories: {
    // General question
    general: 'Question générale',
    // A PDF tool
    pdf_tool: 'Un outil PDF',
    // File conversion
    conversion: 'Conversion de fichiers',
    // AI features
    ai: 'Fonctions d’IA',
    // Account and sign-in
    account: 'Compte et connexion',
    // Billing
    billing: 'Facturation',
    // Payment
    payment: 'Paiement',
    // Refund
    refund: 'Remboursement',
    // Bug report
    bug: 'Signaler un bug',
    // Feature request
    feature: 'Suggestion de fonctionnalité',
    // Other
    other: 'Autre',
  },
  statuses: {
    // Open
    open: 'Ouverte',
    // In progress
    in_progress: 'En cours',
    // Waiting for your reply
    waiting_customer: 'En attente de votre réponse',
    // Resolved
    resolved: 'Résolue',
    // Closed
    closed: 'Fermée',
  },
  list: {
    // My support tickets
    title: 'Mes demandes d’assistance',
    // You have not opened any support tickets yet.
    empty: 'Vous n’avez encore ouvert aucune demande d’assistance.',
    // {signIn} to see the support tickets of your account.
    signIn: '{signIn} pour voir les demandes d’assistance de votre compte.',
    // Sign in
    signInLink: 'Connectez-vous',
  },
  ticket: {
    // Help & Support
    back: 'Aide et assistance',
    // Opened {date}
    opened: 'Ouverte le {date}',
    // Topic
    category: 'Sujet',
    // Status
    status: 'Statut',
    // Conversation
    conversation: 'Conversation',
    // You
    you: 'Vous',
    // PDF NOVA support
    team: 'Assistance PDF NOVA',
    // Attachment
    attachment: 'Pièce jointe',
    // Your reply
    replyLabel: 'Votre réponse',
    // Send reply
    send: 'Envoyer la réponse',
    // Sending…
    sending: 'Envoi…',
    // Reply sent.
    sent: 'Réponse envoyée.',
    // Replying reopens the ticket.
    reopenNote: 'Répondre rouvre la demande.',
    // Close ticket
    close: 'Fermer la demande',
    // Close this ticket? You can reply later to reopen it.
    closeConfirm: 'Fermer cette demande ? Vous pourrez répondre plus tard pour la rouvrir.',
    // This ticket is closed. Reply to reopen it.
    closed: 'Cette demande est fermée. Répondez pour la rouvrir.',
    // This page is private: anyone with its link can read and answer this ticket. Do not share the link.
    guestNote:
      'Cette page est privée : toute personne disposant de son lien peut lire cette demande et y répondre. Ne partagez pas ce lien.',
  },
  accountCard: {
    // Help & Support
    title: 'Aide et assistance',
    // Questions, problems and your support tickets
    description: 'Questions, problèmes et vos demandes d’assistance',
    // Contact the PDF NOVA team and follow the answers to your requests.
    body: 'Contactez l’équipe PDF NOVA et suivez les réponses à vos demandes.',
    // Open Help & Support
    link: 'Ouvrir l’aide et l’assistance',
  },
  email: {
    // We received your request {ref}
    confirmSubject: 'Nous avons bien reçu votre demande {ref}',
    // We received your request
    confirmHeading: 'Nous avons bien reçu votre demande',
    // Thank you for contacting PDF NOVA. Your ticket number is {ref} (“{subject}”). We will reply by email and on the ticket page.
    confirmBody:
      'Merci d’avoir contacté PDF NOVA. Votre numéro de demande est {ref} (« {subject} »). Nous vous répondrons par e-mail et sur la page de la demande.',
    // The button below is your private link to this ticket. Keep this email and do not forward it: anyone with the link can read and answer the ticket.
    confirmGuest:
      'Le bouton ci-dessous est votre lien privé vers cette demande. Conservez cet e-mail et ne le transférez pas : toute personne disposant du lien peut lire la demande et y répondre.',
    // Open your ticket
    open: 'Ouvrir votre demande',
    // New reply to your request {ref}
    replySubject: 'Nouvelle réponse à votre demande {ref}',
    // The PDF NOVA team replied
    replyHeading: 'L’équipe PDF NOVA vous a répondu',
    // Reply to your ticket {ref} (“{subject}”):
    replyIntro: 'Réponse à votre demande {ref} (« {subject} ») :',
    // To answer, open the private link in the confirmation email for {ref}.
    replyGuest: 'Pour répondre, ouvrez le lien privé de l’e-mail de confirmation de la demande {ref}.',
    // If the button does not work, copy this link into your browser:
    linkFallback: 'Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :',
    // This email is about your support request on the PDF NOVA website ({url}).
    footer: 'Cet e-mail concerne votre demande d’assistance sur le site PDF NOVA ({url}).',
  },
};

export default support;
